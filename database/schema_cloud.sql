-- QA Pathshala schema for cloud MySQL (TiDB Cloud). Select your database first, then run.

CREATE TABLE IF NOT EXISTS demo_requests (
  request_id  INT NOT NULL AUTO_INCREMENT,
  full_name   VARCHAR(100) NOT NULL,
  phone       VARCHAR(20)  NOT NULL,
  email       VARCHAR(100) DEFAULT NULL,
  course      VARCHAR(50)  NOT NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'NEW',   -- NEW / CONTACTED / ENROLLED / NOT_INTERESTED
  created_at  TIMESTAMP    NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (request_id),
  KEY idx_demo_created (created_at),
  KEY idx_demo_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
