-- Users and Roles
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,      -- bcrypt hash
    role TEXT NOT NULL CHECK(role IN ('admin', 'base_commander', 'logistics_officer')),
    base_id INTEGER,                   -- NULL for admin, else references base
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (base_id) REFERENCES bases(id)
);

-- Bases (military installations)
CREATE TABLE bases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    location TEXT
);

-- Equipment Types (e.g., weapons, vehicles)
CREATE TABLE equipment_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL
);

-- Assets (each physical item)
CREATE TABLE assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    equipment_type_id INTEGER NOT NULL,
    serial_number TEXT UNIQUE,
    current_base_id INTEGER,            -- where the asset is currently located
    status TEXT DEFAULT 'available' CHECK(status IN ('available', 'assigned', 'expended', 'in_transit')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (equipment_type_id) REFERENCES equipment_types(id),
    FOREIGN KEY (current_base_id) REFERENCES bases(id)
);

-- Purchases (incoming assets)
CREATE TABLE purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    base_id INTEGER NOT NULL,
    equipment_type_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2),
    purchase_date DATE NOT NULL,
    notes TEXT,
    created_by INTEGER,                 -- user id who recorded
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (base_id) REFERENCES bases(id),
    FOREIGN KEY (equipment_type_id) REFERENCES equipment_types(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Transfers between bases
CREATE TABLE transfers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    from_base_id INTEGER NOT NULL,
    to_base_id INTEGER NOT NULL,
    transferred_by INTEGER,              -- user id
    transferred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'cancelled')),
    completed_at TIMESTAMP,
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (from_base_id) REFERENCES bases(id),
    FOREIGN KEY (to_base_id) REFERENCES bases(id),
    FOREIGN KEY (transferred_by) REFERENCES users(id)
);

-- Assignments (assets assigned to personnel)
CREATE TABLE assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    assigned_to TEXT NOT NULL,            -- personnel name/id
    base_id INTEGER NOT NULL,              -- base where assignment occurs
    assigned_by INTEGER,                   -- user id
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    returned_at TIMESTAMP,                 -- null if still assigned
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (base_id) REFERENCES bases(id),
    FOREIGN KEY (assigned_by) REFERENCES users(id)
);

-- Expenditures (assets consumed, e.g., ammunition)
CREATE TABLE expenditures (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER NOT NULL,
    base_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,              -- if asset is a bulk item; otherwise 1
    expended_by INTEGER,                     -- user id
    expended_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reason TEXT,
    FOREIGN KEY (asset_id) REFERENCES assets(id),
    FOREIGN KEY (base_id) REFERENCES bases(id),
    FOREIGN KEY (expended_by) REFERENCES users(id)
);

-- Transaction Log (audit trail)
CREATE TABLE transaction_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,                    -- e.g., 'CREATE_PURCHASE', 'TRANSFER'
    details TEXT,                            -- JSON with relevant IDs
    ip_address TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);