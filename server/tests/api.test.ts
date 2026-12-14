import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import connectDatabase from '../src/utils/database.js';

const compound = {
  cid: 2519,
  title: 'Caffeine',
  formula: 'C8H10N4O2',
  molecularWeight: '194.19',
  iupacName: '1,3,7-trimethylpurine-2,6-dione',
  imageUrl:
    'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/2519/PNG?image_size=300x300',
};

let mongo: MongoMemoryServer;
let tokenA = '';
let tokenB = '';
let favoriteId = '';

const signup = (email: string) =>
  request(app)
    .post('/signup')
    .send({ name: 'Persona de prueba', email, password: 'secreta123' });

describe('API de ChemExplorer', () => {
  before(async () => {
    mongo = await MongoMemoryServer.create();
    await connectDatabase(mongo.getUri('chemexplorer-test'));
    await mongoose.model('User').syncIndexes();
    await mongoose.model('Favorite').syncIndexes();
  });

  after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  it('GET /health responde 200 sin token', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });

  it('POST /signup crea la cuenta (201) sin devolver la contraseña', async () => {
    const res = await signup('ana@example.com');
    assert.equal(res.status, 201);
    assert.equal(res.body.email, 'ana@example.com');
    assert.equal(res.body.password, undefined);
    assert.equal((await signup('beto@example.com')).status, 201);
  });

  it('POST /signup responde 409 con un correo repetido', async () => {
    assert.equal((await signup('ana@example.com')).status, 409);
  });

  it('POST /signup responde 400 con datos incompletos o no válidos', async () => {
    const empty = await request(app).post('/signup').send({});
    const badEmail = await request(app)
      .post('/signup')
      .send({ name: 'Ana', email: 'no-es-correo', password: 'secreta123' });
    const shortPassword = await request(app)
      .post('/signup')
      .send({ name: 'Ana', email: 'ana2@example.com', password: '123' });
    const badJson = await request(app)
      .post('/signup')
      .set('Content-Type', 'application/json')
      .send('{"mal json');
    assert.equal(empty.status, 400);
    assert.equal(badEmail.status, 400);
    assert.equal(shortPassword.status, 400);
    assert.equal(badJson.status, 400);
  });

  it('POST /signin devuelve un JWT (200) y 401 con credenciales malas', async () => {
    const ok = await request(app)
      .post('/signin')
      .send({ email: 'ana@example.com', password: 'secreta123' });
    assert.equal(ok.status, 200);
    assert.equal(typeof ok.body.token, 'string');
    tokenA = ok.body.token;

    const okB = await request(app)
      .post('/signin')
      .send({ email: 'beto@example.com', password: 'secreta123' });
    tokenB = okB.body.token;

    const wrong = await request(app)
      .post('/signin')
      .send({ email: 'ana@example.com', password: 'otra-clave' });
    assert.equal(wrong.status, 401);
    const missing = await request(app).post('/signin').send({});
    assert.equal(missing.status, 400);
  });

  it('las rutas protegidas responden 401 sin token o con un token falso', async () => {
    assert.equal((await request(app).get('/users/me')).status, 401);
    const fake = await request(app)
      .get('/favorites')
      .set('Authorization', 'Bearer token-falso');
    assert.equal(fake.status, 401);
  });

  it('GET /users/me devuelve el perfil sin la contraseña', async () => {
    const res = await request(app)
      .get('/users/me')
      .set('Authorization', 'Bearer ' + tokenA);
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'Persona de prueba');
    assert.equal(res.body.password, undefined);
  });

  it('POST /favorites guarda un compuesto (201), 409 si se repite y 400 si faltan datos', async () => {
    const res = await request(app)
      .post('/favorites')
      .set('Authorization', 'Bearer ' + tokenA)
      .send(compound);
    assert.equal(res.status, 201);
    favoriteId = res.body._id;

    const repeated = await request(app)
      .post('/favorites')
      .set('Authorization', 'Bearer ' + tokenA)
      .send(compound);
    assert.equal(repeated.status, 409);

    const invalid = await request(app)
      .post('/favorites')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ cid: 'abc', title: 'X', imageUrl: compound.imageUrl });
    assert.equal(invalid.status, 400);

    const badImage = await request(app)
      .post('/favorites')
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ ...compound, cid: 702, imageUrl: 'https://otro.com/a.png' });
    assert.equal(badImage.status, 400);
  });

  it('GET /favorites devuelve solo los registros de quien pide', async () => {
    const mine = await request(app)
      .get('/favorites')
      .set('Authorization', 'Bearer ' + tokenA);
    const others = await request(app)
      .get('/favorites')
      .set('Authorization', 'Bearer ' + tokenB);
    assert.equal(mine.status, 200);
    assert.equal(mine.body.length, 1);
    assert.equal(others.body.length, 0);
  });

  it('PATCH /favorites/:id cambia la nota solo a su dueño', async () => {
    const ok = await request(app)
      .patch('/favorites/' + favoriteId)
      .set('Authorization', 'Bearer ' + tokenA)
      .send({ note: 'Estimulante del café' });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.note, 'Estimulante del café');
    const forbidden = await request(app)
      .patch('/favorites/' + favoriteId)
      .set('Authorization', 'Bearer ' + tokenB)
      .send({ note: 'hola' });
    assert.equal(forbidden.status, 403);
  });

  it('DELETE /favorites/:id: 400, 404, 403 y 200', async () => {
    const auth = (token: string) => ({ Authorization: 'Bearer ' + token });
    const badId = await request(app).delete('/favorites/123').set(auth(tokenA));
    const missing = await request(app)
      .delete('/favorites/' + new mongoose.Types.ObjectId().toString())
      .set(auth(tokenA));
    const forbidden = await request(app)
      .delete('/favorites/' + favoriteId)
      .set(auth(tokenB));
    const ok = await request(app)
      .delete('/favorites/' + favoriteId)
      .set(auth(tokenA));
    assert.equal(badId.status, 400);
    assert.equal(missing.status, 404);
    assert.equal(forbidden.status, 403);
    assert.equal(ok.status, 200);
  });

  it('una ruta que no existe responde 404', async () => {
    const res = await request(app).get('/no-existe');
    assert.equal(res.status, 404);
    assert.equal(res.body.message, 'Recurso solicitado no encontrado');
  });

  it('el limitador de /signin responde 429 al superar el tope', async () => {
    let lastStatus = 0;
    for (let i = 0; i < 12; i += 1) {
      const res = await request(app)
        .post('/signin')
        .send({ email: 'ana@example.com', password: 'otra-clave' });
      lastStatus = res.status;
    }
    assert.equal(lastStatus, 429);
  });
});
