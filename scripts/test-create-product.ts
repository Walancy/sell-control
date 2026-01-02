import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

// Load environment variables manually to be sure
const envPath = path.resolve(process.cwd(), '.env.local');
const envConfig = dotenv.parse(fs.readFileSync(envPath));

for (const k in envConfig) {
    process.env[k] = envConfig[k];
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase URL or Key');
    process.exit(1);
}

console.log('URL:', supabaseUrl);
const supabase = createClient(supabaseUrl, supabaseKey);

async function testCreateProduct() {
    console.log('Testing product creation...');

    const testProduct = {
        name: 'Test Product ' + Date.now(),
        brand: 'Test Brand',
        sku: 'TEST-' + Date.now(),
        category: 'Cabelos',
        price: 100.00,
        stock: 10,
        status: 'Disponível',
        active: true
    };

    try {
        const { data, error } = await supabase
            .from('products')
            .insert([testProduct])
            .select()
            .single();

        if (error) {
            console.error('Supabase Error:', JSON.stringify(error, null, 2));
        } else {
            console.log('Success! Created product:', data);

            // Clean up
            await supabase.from('products').delete().eq('id', data.id);
            console.log('Cleaned up test product.');
        }
    } catch (err) {
        console.error('Unexpected Error:', err);
    }
}

testCreateProduct();
