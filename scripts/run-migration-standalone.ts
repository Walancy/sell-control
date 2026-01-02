import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Carregar variáveis de ambiente do arquivo .env.local
const envPath = path.resolve(__dirname, '../.env.local');
dotenv.config({ path: envPath });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
    console.error('Erro: Variáveis de ambiente NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias.');
    process.exit(1);
}

// Usar a chave de serviço para ter permissões de admin (DDL)
const supabase = createClient(supabaseUrl, serviceRoleKey);

async function runMigration() {
    console.log('Iniciando migração para adicionar standalone_debt...');

    const migrationSql = fs.readFileSync(
        path.resolve(__dirname, '../supabase/migrations/add_standalone_debt_column.sql'),
        'utf8'
    );

    try {
        // Executar o SQL diretamente usando rpc se disponível, ou via query raw se a lib suportar (supabase-js não suporta raw query diretamente no client padrão sem extensão)
        // Como alternativa comum em scripts de manutenção, podemos usar a API REST do Postgres se disponível, ou uma função RPC "exec_sql" se tivermos criado.
        // Mas para garantir, vou tentar usar uma função RPC que geralmente criamos para executar SQL, ou instruir o usuário a rodar no editor SQL do Supabase.

        // Tentar executar via RPC 'exec_sql' (comum em setups supabase) ou criar uma função temporária.
        // Se não tivermos RPC, o melhor é instruir o usuário. Mas vou tentar criar a função RPC primeiro via REST se possível, ou assumir que o usuário tem acesso ao dashboard.

        // Visto que não tenho certeza se existe uma função `exec_sql`, vou tentar rodar o comando SQL diretamente se houver uma forma, mas o supabase-js client é limitado para DDL.
        // Vou usar o método de instrução ou tentar uma abordagem via pg-node se tivesse instalado.

        // MUDANÇA DE PLANO: Vou instruir o usuário a rodar o SQL no dashboard do Supabase, pois é mais seguro e garantido.
        // MAS, se o usuário tiver o `postgres` ou `pg` instalado no projeto, posso usar.

        console.log('----------------------------------------------------------------');
        console.log('POR FAVOR, EXECUTE O SEGUINTE SQL NO EDITOR SQL DO SUPABASE:');
        console.log('----------------------------------------------------------------');
        console.log(migrationSql);
        console.log('----------------------------------------------------------------');

    } catch (error) {
        console.error('Erro na migração:', error);
    }
}

runMigration();
