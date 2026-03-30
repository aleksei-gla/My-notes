-- Initialize schemas for each microservice
CREATE SCHEMA IF NOT EXISTS auth_schema;
CREATE SCHEMA IF NOT EXISTS users_schema;
CREATE SCHEMA IF NOT EXISTS parts_schema;
CREATE SCHEMA IF NOT EXISTS billing_schema;
CREATE SCHEMA IF NOT EXISTS chat_schema;
CREATE SCHEMA IF NOT EXISTS notification_schema;

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA auth_schema TO zipparts;
GRANT ALL PRIVILEGES ON SCHEMA users_schema TO zipparts;
GRANT ALL PRIVILEGES ON SCHEMA parts_schema TO zipparts;
GRANT ALL PRIVILEGES ON SCHEMA billing_schema TO zipparts;
GRANT ALL PRIVILEGES ON SCHEMA chat_schema TO zipparts;
GRANT ALL PRIVILEGES ON SCHEMA notification_schema TO zipparts;
