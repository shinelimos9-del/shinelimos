const test = require('node:test');
const assert = require('node:assert/strict');
const { vehicleDefaultUpdates, syncVehicleDefaults } = require('../src/services/vehicleDefaults');

const legacySedan = {
  vehicle_name: 'Executive Sedan', vehicle_class_name: 'Luxury sedan',
  discription: 'The Cadillac XTS is a sophisticated executive sedan.',
  image: 'https://res.cloudinary.com/demo/image/upload/v1/vehicle_images/mkxzqmmhyway2cf9mv3c.png',
  images: [
    'https://res.cloudinary.com/demo/image/upload/v1/vehicle_images/mkxzqmmhyway2cf9mv3c.png',
    'https://res.cloudinary.com/demo/image/upload/v1/vehicle_images/sub-interior.jpg',
  ],
  passenger_capacity: '3', luggage_capacity: '3',
};

test('legacy sedan gets E-Class copy and matched main photo, gallery keeps sub-images', () => {
  const u = vehicleDefaultUpdates(legacySedan);
  assert.match(u.discription, /Mercedes-Benz E-Class/);
  assert.doesNotMatch(u.discription, /XTS/);
  assert.match(u.image, /c3e94d5e/);
  assert.equal(u.images[0], u.image);
  assert.ok(u.images.includes('https://res.cloudinary.com/demo/image/upload/v1/vehicle_images/sub-interior.jpg'));
  assert.ok(!u.images.some((i) => i.includes('mkxzqmmhyway2cf9mv3c')));
});

test('legacy SUV name/description become Luxury SUV / Escalade ESV', () => {
  const u = vehicleDefaultUpdates({
    vehicle_name: 'Executive-Luxury-SUV', vehicle_class_name: 'Luxury SUV',
    discription: 'The Cadillac Escalade is a bold SUV.',
    image: 'https://res.cloudinary.com/demo/cagpvi3hyqav8ot5fd9i.png', images: [],
    passenger_capacity: '6', luggage_capacity: '6',
  });
  assert.equal(u.vehicle_name, 'Luxury SUV');
  assert.match(u.discription, /Cadillac Escalade ESV/);
  assert.match(u.image, /ac417d5a/);
});

test('admin edits are never overwritten by defaults', () => {
  const edited = {
    vehicle_name: 'My Custom Sedan', vehicle_class_name: 'Luxury sedan',
    discription: 'Admin-written description.',
    image: 'https://example.com/admin-main.jpg',
    images: ['https://example.com/admin-main.jpg', 'https://example.com/admin-sub.jpg'],
    passenger_capacity: '4', luggage_capacity: '2',
  };
  assert.deepEqual(vehicleDefaultUpdates(edited), {});
});

test('sync persists repaired record once and is idempotent', async () => {
  let saves = 0;
  const record = { ...legacySedan, save: async () => { saves += 1; } };
  await syncVehicleDefaults([record]);
  assert.equal(saves, 1);
  assert.match(record.discription, /E-Class/);
  await syncVehicleDefaults([record]);
  assert.equal(saves, 1);
});

test('non-core vehicles are untouched (static bus fallback stays static)', () => {
  assert.deepEqual(vehicleDefaultUpdates({ vehicle_name: '55 Passenger Motor Coach', discription: 'Coach.' }), {});
});
