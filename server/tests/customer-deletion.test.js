
import { test } from 'node:test';
import assert from 'node:assert/strict';

import Customer from '../models/Customer.js';
import User from '../models/User.js';
import { permanentlyDeleteCustomer } from '../services/customer.service.js';

test('deletes customer login but preserves customer profile', async () => {
  const originalFindOne = Customer.findOne;
  const originalCount = Customer.countDocuments;
  const originalDelete = User.deleteOne;

  const userId = 'customer-user-123';

  const customer = {
    _id: 'customer-123',
    businessId: 'business-123',
    userId,
    archived: false,
    accountDeleted: false,
    accountDeletedAt: null,
    save: async function () {
      return this;
    },
  };

  let deletedUser = false;

  try {
    Customer.findOne = async () => customer;
    Customer.countDocuments = async () => 0;
    User.deleteOne = async (filter) => {
      assert.equal(String(filter._id), userId);
      assert.equal(filter.role, 'customer');
      deletedUser = true;
    };

    const result = await permanentlyDeleteCustomer(customer);

    assert.equal(result.accountDeleted, true);
    assert.equal(result.archived, true);
    assert.equal(result.userId, undefined);
    assert.ok(result.accountDeletedAt instanceof Date);
    assert.equal(deletedUser, true);
  } finally {
    Customer.findOne = originalFindOne;
    Customer.countDocuments = originalCount;
    User.deleteOne = originalDelete;
  }
});

test('does not delete an already deleted customer again', async () => {
  const originalFindOne = Customer.findOne;

  const customer = {
    _id: 'customer-123',
    businessId: 'business-123',
    accountDeleted: true,
  };

  try {
    Customer.findOne = async () => customer;

    await assert.rejects(
      permanentlyDeleteCustomer(customer),
      { message: 'Customer account is already deleted' }
    );
  } finally {
    Customer.findOne = originalFindOne;
  }
});

test('keeps login when another active customer profile uses it', async () => {
  const originalFindOne = Customer.findOne;
  const originalCount = Customer.countDocuments;
  const originalDelete = User.deleteOne;

  const userId = 'shared-customer-user';

  const customer = {
    _id: 'customer-123',
    businessId: 'business-123',
    userId,
    archived: false,
    accountDeleted: false,
    save: async function () {
      return this;
    },
  };

  let deletedUser = false;

  try {
    Customer.findOne = async () => customer;
    Customer.countDocuments = async () => 1;
    User.deleteOne = async () => {
      deletedUser = true;
    };

    await permanentlyDeleteCustomer(customer);

    assert.equal(customer.accountDeleted, true);
    assert.equal(customer.userId, undefined);
    assert.equal(deletedUser, false);
  } finally {
    Customer.findOne = originalFindOne;
    Customer.countDocuments = originalCount;
    User.deleteOne = originalDelete;
  }
});
