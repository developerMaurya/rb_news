import request from 'supertest';
import app from '../app';
import { connectDatabase, closeDatabase } from '../config/database';
import { seedDatabase } from '../scripts/seed';
import { State } from '../modules/locations/state.model';
import { District } from '../modules/locations/district.model';
import { Tehsil } from '../modules/locations/tehsil.model';

describe('Location Hierarchy API Suite (States, Districts, Tehsils)', () => {
  let superAdminToken = '';
  const timestamp = Date.now();

  const getSuperAdminToken = async () => {
    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'superadmin@jansamvad.com',
      password: 'Admin@123456',
    });
    return loginRes.body.data.accessToken;
  };

  beforeAll(async () => {
    await connectDatabase();
    await seedDatabase();
    superAdminToken = await getSuperAdminToken();
  }, 30000);

  afterAll(async () => {
    await Tehsil.deleteMany({ name: /Test Tehsil/ });
    await District.deleteMany({ name: /Test District/ });
    await State.deleteMany({ name: /Test State/ });
    await closeDatabase();
  });

  let stateId = '';
  let districtId = '';
  let tehsilId = '';

  it('1. Create New State', async () => {
    const res = await request(app)
      .post('/api/v1/states')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        name: `Test State ${timestamp}`,
        nameHindi: 'परीक्षण राज्य',
        code: `TS${timestamp.toString().slice(-4)}`,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.slug).toBeDefined();

    stateId = res.body.data._id;
  }, 30000);

  it('2. Create District under State', async () => {
    const res = await request(app)
      .post('/api/v1/districts')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        state: stateId,
        name: `Test District ${timestamp}`,
        nameHindi: 'परीक्षण जिला',
        code: `TD${timestamp.toString().slice(-4)}`,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.state).toBe(stateId);

    districtId = res.body.data._id;
  }, 30000);

  it('3. Fail creating District with non-existent State', async () => {
    const res = await request(app)
      .post('/api/v1/districts')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        state: '6a83f094ffec14276e474aa8',
        name: 'Invalid District',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Parent state does not exist');
  }, 30000);

  it('4. Create Tehsil under District', async () => {
    const res = await request(app)
      .post('/api/v1/tehsils')
      .set('Authorization', `Bearer ${superAdminToken}`)
      .send({
        district: districtId,
        name: `Test Tehsil ${timestamp}`,
        nameHindi: 'परीक्षण तहसील',
      });

    expect(res.status).toBe(201);
    expect(res.body.data.district).toBe(districtId);

    tehsilId = res.body.data._id;
  }, 30000);

  it('5. Filter Districts by State ID', async () => {
    const res = await request(app).get(`/api/v1/districts?stateId=${stateId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0]._id).toBe(districtId);
  }, 30000);

  it('6. Filter Tehsils by District ID', async () => {
    const res = await request(app).get(`/api/v1/tehsils?districtId=${districtId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0]._id).toBe(tehsilId);
  }, 30000);

  it('7. Prevent State deletion when child Districts exist', async () => {
    const res = await request(app)
      .delete(`/api/v1/states/${stateId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('associated districts');
  }, 30000);

  it('8. Delete Tehsil, District, and State sequentially', async () => {
    const delTehsil = await request(app)
      .delete(`/api/v1/tehsils/${tehsilId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(delTehsil.status).toBe(200);

    const delDistrict = await request(app)
      .delete(`/api/v1/districts/${districtId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(delDistrict.status).toBe(200);

    const delState = await request(app)
      .delete(`/api/v1/states/${stateId}`)
      .set('Authorization', `Bearer ${superAdminToken}`);
    expect(delState.status).toBe(200);
  }, 30000);
});
