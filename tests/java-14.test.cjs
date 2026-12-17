const { test, before, beforeEach, after } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { PGlite } = require("@electric-sql/pglite");

const db = new PGlite();
let user;
async function sql(parts, ...values) {
  const query = parts.reduce((s, part, i) => s + "$" + i + part);
  return (await db.query(query, values)).rows;
}

// Vet?m n? procesin e testit. Roli dhe pron?sia lexohen nga PostgreSQL.
function stub(name, exports) {
  const id = require.resolve(name);
  require.cache[id] = { id, loaded: true, exports };
}
stub("server-only", {});
stub("../src/lib/db.ts", { sql });
stub("next-auth", { getServerSession: async () => ({ user: { id: user } }) });
const notices = require("../src/app/api/njoftimet/route.ts");
const { GET, POST } = require("../src/app/api/udhetimet/[id]/gjendja/route.ts");

before(async () => {
  for (const suffix of ["", "-java05", "-java09-java10", "-java11", "-java12"]) {
    await db.exec(readFileSync("schema" + suffix + ".sql", "utf8").replace(/^\uFEFF/, ""));
  }
  await db.exec(`
    INSERT INTO profilet VALUES ('10','Dritoni','shofer'), ('11','Beni','shofer'),
      ('12','Arta','udhetar'), ('13','Ana','udhetar');
    INSERT INTO udhetimet VALUES ('U7','Gjilan','AAB','08:00','Qendra',1,'10'),
      ('U9','Lipjan','AAB','08:00','Qendra',1,'11');
  `);
});
beforeEach(async () => {
  await db.exec(`
    TRUNCATE kerkesat, njoftimet;
    UPDATE udhetimet SET vende=1 WHERE id='U7';
    INSERT INTO kerkesat(id,udhetimi_id,udhetari_id) VALUES (2,'U7','12');
  `);
});
after(() => db.close());

async function accept(driver, id, expected) {
  user = driver;
  const response = await POST(new Request("http://localhost/api/udhetimet/U7/gjendja", {
    method: "POST", body: JSON.stringify({ veprimi: "prano", kerkesaId: id, shofer_id: "10" })
  }), { params: Promise.resolve({ id: "U7" }) });
  console.log("K" + id, response.status);
  assert.equal(response.status, expected);
}

async function check(seats, statuses) {
  const { rows } = await db.query(`
    SELECT u.vende, k.statusi FROM udhetimet u JOIN kerkesat k ON k.udhetimi_id=u.id
    WHERE u.id='U7' ORDER BY k.id`);
  console.log("U7", JSON.stringify(rows));
  assert.deepEqual(rows.map(row => row.statusi), statuses);
  assert.equal(rows[0].vende, seats);
}

test("1 Dritoni pranon K2", async () => {
  await accept("10", 2, 200);
  await check(0, ["e_pranuar"]);
  assert.equal((await db.query("SELECT * FROM njoftimet WHERE kerkesa_id=2 AND marresi_id='12'")).rows.length, 1);
});

test("2 K1 merr vendin e fundit", async () => {
  await db.exec("INSERT INTO kerkesat(id,udhetimi_id,udhetari_id) VALUES (1,'U7','13')");
  await accept("10", 1, 200);
  await accept("10", 2, 409);
  await check(0, ["e_pranuar", "ne_pritje"]);
});

test("3 Beni nuk ka leje", async () => {
  await accept("11", 2, 403);
  await check(1, ["ne_pritje"]);
});

test("4 Kërkesa dhe njoftimi arrijnë vetëm te pronari, pastaj te udhëtarja", async () => {
  const params = { params: Promise.resolve({ id: "U9" }) };
  const request = (body) => new Request("http://localhost/api", {
    method: "POST", body: JSON.stringify(body)
  });
  const list = async () => (await notices.GET()).json();
  const view = async () => (await GET(new Request("http://localhost/api"), params)).json();
  user = "12";
  const create = () => POST(request({ veprimi: "kerko", shofer_id: "10" }), params);
  assert.equal((await create()).status, 200);
  assert.equal((await create()).status, 409);
  const [pending] = (await view()).kerkesat;
  assert.equal(pending.statusi, "ne_pritje");
  assert.equal((await list()).palexuar, 0);
  user = "11";
  assert.deepEqual((await view()).kerkesat, [pending]);
  const inbox = await list();
  assert.equal(inbox.palexuar, 1);
  const [notice] = inbox.njoftimet;
  assert.equal(notice.kerkesa_id, pending.id);
  assert.equal(notice.udhetari, "Arta");
  assert.equal(notice.lloji, "kerkese_e_re");
  const open = () => notices.POST(request({ id: notice.id }));
  user = "10";
  assert.deepEqual((await view()).kerkesat, []);
  assert.equal((await list()).njoftimet.length, 0);
  assert.equal((await open()).status, 403);
  user = "11";
  assert.equal((await open()).status, 200);
  assert.equal((await list()).palexuar, 0);
  assert.equal((await POST(request({veprimi:"prano",kerkesaId:pending.id}), params)).status, 200);
  assert.equal((await list()).njoftimet.length, 0);
  const accepted = await view();
  assert.equal(accepted.vende, 0);
  assert.equal(accepted.kerkesat[0].statusi, "e_pranuar");
  user = "12";
  assert.equal((await view()).vende, 0);
  assert.equal((await view()).kerkesat[0].statusi, "e_pranuar");
  assert.equal((await list()).njoftimet[0].lloji, "e_pranuar");
});

test("5 Një shofer fiktiv pa identitet GitHub nuk merr kërkesa", async () => {
  user = "12";
  const response = await POST(new Request("http://localhost/api", {
    method: "POST", body: JSON.stringify({veprimi:"kerko"})
  }), {params: Promise.resolve({id:"1"})});
  assert.equal(response.status, 409);
  assert.equal((await db.query("SELECT * FROM kerkesat WHERE udhetimi_id='1'")).rows.length, 0);
  assert.equal((await db.query("SELECT * FROM njoftimet")).rows.length, 0);
});
