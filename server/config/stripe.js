import Stripe from 'stripe';
import { env } from './environment.js';

export const stripe = env.stripe.secretKey ? new Stripe(env.stripe.secretKey) : null;
