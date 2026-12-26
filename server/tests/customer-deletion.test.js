
import { test } from 'node:test';
import assert from 'node:assert/strict';

import Customer from '../models/Customer.js';
import User from '../models/User.js';
import {
  disableAccount,
  enableAccount,
} from '../controllers/customer.controller.js';

function mockResponse() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

test('disables customer account and invalidates existing sessions', async () => {
  const originalFindOne = Customer.findOne;
  const originalUpdateOne = User.updateOne;

  const customer = {
    _id: 'customer-123',
    businessId: 'business-123',
    userId: 'user-123',
    accountDisabled: false,
    accountDisabledAt: null,
    save: async function () {
      return this;
    },
  };

  let updatedUser = false;

  try {
    Customer.findOne = async () => customer;

    User.updateOne = async (filter, update) => {
      assert.equal(String(filter._id), 'user-123');
      assert.equal(filter.role, 'customer');
      assert.equal(update.$inc.tokenVersion, 1);
      updatedUser = true;
    };

    const req = {
      params: { id: 'customer-123' },
      businessId: 'business-123',
    };

    const res = mockResponse();

    await disableAccount(req, res);

    assert.equal(customer.accountDisabled, true);
    assert.ok(customer.accountDisabledAt instanceof Date);
    assert.equal(updatedUser, true);
  } finally {
    Customer.findOne = originalFindOne;
    User.updateOne = originalUpdateOne;
  }
});

test('enables customer account without changing login ownership', async () => {
  const originalFindOne = Customer.findOne;

  const customer = {
    _id: 'customer-123',
    businessId: 'business-123',
    userId: 'user-123',
    accountDisabled: true,
    accountDisabledAt: new Date(),
    save: async function () {
      return this;
    },
  };

  try {
    Customer.findOne = async () => customer;

    const req = {
      params: { id: 'customer-123' },
      businessId: 'business-123',
    };

    const res = mockResponse();

    await enableAccount(req, res);

    assert.equal(customer.accountDisabled, false);
    assert.equal(customer.accountDisabledAt, null);
    assert.equal(customer.userId, 'user-123');
  } finally {
    Customer.findOne = originalFindOne;
  }
});
