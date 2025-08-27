-- Create table for tick data and convert to hypertable
CREATE TABLE IF NOT EXISTS ticks (
  time TIMESTAMPTZ NOT NULL,
  symbol TEXT NOT NULL,
  price DOUBLE PRECISION NOT NULL,
  volume BIGINT DEFAULT 0,
  PRIMARY KEY (time, symbol)
);

-- Ensure the TimescaleDB extension is available before calling create_hypertable
CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

SELECT create_hypertable('ticks', 'time', if_not_exists => TRUE);
CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;
