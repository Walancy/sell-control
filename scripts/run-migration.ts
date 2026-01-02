import { supabase } from '../lib/supabase';
import * as fs from 'fs';
import * as path from 'path';

async function runMigration() {
    try {
        const migrationPath = path.join(__dirname, '../supabase/migrations/add_total_debt_column.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        console.log('Running migration: add_total_debt_column.sql');

        const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });

        if (error) {
            console.error('Migration failed:', error);
            process.exit(1);
        }

        console.log('Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error running migration:', error);
        process.exit(1);
    }
}

runMigration();
