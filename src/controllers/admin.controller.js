const { db } = require('../config/database');

// @desc    Get all data from a table
// @route   GET /api/admin/data/:table
// @access  Private (Admin only)
exports.getTableData = async (req, res) => {
    try {
        const { table } = req.params;
        
        // Allowed tables (security)
        const allowedTables = [
            'users',
            'copy_traders',
            'trader_applications',
            'copy_subscriptions',
            'payments',
            'wallets',
            'transactions',
            'ea_bots'
        ];

        if (!allowedTables.includes(table)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid table name'
            });
        }

        // Get columns
        const [columns] = await db.query(
            `SHOW COLUMNS FROM ${table}`
        );
        const columnNames = columns.map(col => col.Field);

        // Get data
        const [rows] = await db.query(
            `SELECT * FROM ${table} ORDER BY id DESC LIMIT 100`
        );

        // Get count
        const [count] = await db.query(
            `SELECT COUNT(*) as total FROM ${table}`
        );

        res.status(200).json({
            success: true,
            data: {
                rows,
                columns: columnNames,
                stats: {
                    total: count[0].total,
                }
            }
        });
    } catch (error) {
        console.error('Get table data error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get table data'
        });
    }
};