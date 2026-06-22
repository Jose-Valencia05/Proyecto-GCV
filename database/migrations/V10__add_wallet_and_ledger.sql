-- Add download_credits column to tab_user if not exists
ALTER TABLE tab_user
ADD COLUMN IF NOT EXISTS download_credits INT NOT NULL DEFAULT 0;

-- Create tab_transaction_ledger for auditing
CREATE TABLE IF NOT EXISTS tab_transaction_ledger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    amount_mxn DECIMAL(10,2),
    credits_altered INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_transaction_ledger_user FOREIGN KEY (user_id) REFERENCES tab_user(id) ON DELETE CASCADE
);
