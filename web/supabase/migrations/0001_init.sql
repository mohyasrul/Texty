-- Texty Database Schema
-- Phase 1: Users, Licenses, Payments, Device Activations

-- Users table
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz default now() not null
);

create index if not exists idx_users_email on users(email);

-- Licenses table
create table if not exists licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  key text unique not null,
  tier text not null check (tier in ('free', 'lifetime', 'sync')),
  status text not null default 'active' check (status in ('active', 'refunded', 'expired')),
  gateway text check (gateway in ('lemonsqueezy', 'midtrans')),
  gateway_customer_id text,
  gateway_subscription_id text,
  email text,
  activated_at timestamptz,
  expires_at timestamptz,
  last_validated_at timestamptz,
  created_at timestamptz default now() not null
);

create unique index if not exists idx_licenses_key on licenses(key);
create index if not exists idx_licenses_user_id on licenses(user_id);
create index if not exists idx_licenses_status on licenses(status);

-- Payments table
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  license_id uuid not null references licenses(id) on delete cascade,
  gateway text not null check (gateway in ('lemonsqueezy', 'midtrans')),
  gateway_payment_id text not null,
  amount numeric(10, 2) not null,
  currency text not null,
  status text not null check (status in ('pending', 'paid', 'failed', 'refunded')),
  raw_payload jsonb,
  created_at timestamptz default now() not null
);

create index if not exists idx_payments_license_id on payments(license_id);
create index if not exists idx_payments_gateway_payment_id on payments(gateway, gateway_payment_id);

-- Device activations table
create table if not exists device_activations (
  id uuid primary key default gen_random_uuid(),
  license_id uuid not null references licenses(id) on delete cascade,
  device_fingerprint text not null,
  last_seen_at timestamptz default now() not null,
  created_at timestamptz default now() not null,
  unique(license_id, device_fingerprint)
);

create index if not exists idx_device_activations_license_id on device_activations(license_id);
