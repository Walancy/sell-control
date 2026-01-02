const { app, BrowserWindow, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let nextServer;

// Detectar se estamos em produção
const isDev = !app.isPackaged;

async function startNextServer() {
    // Em produção, usar o servidor Next.js standalone
    const nextPath = path.join(__dirname, '../.next/standalone');
    const publicPath = path.join(__dirname, '../public');
    const staticPath = path.join(__dirname, '../.next/static');
    
    console.log('Next standalone path:', nextPath);
    console.log('Standalone exists:', fs.existsSync(nextPath));
    
    // Importar e iniciar o servidor Next.js
    const nextServerPath = path.join(nextPath, 'server.js');
    
    if (fs.existsSync(nextServerPath)) {
        // Configurar variáveis de ambiente para o Next.js
        process.env.HOSTNAME = '127.0.0.1';
        process.env.PORT = '0'; // Porta aleatória
        
        // Iniciar o servidor Next.js
        const { createServer } = require('http');
        const { parse } = require('url');
        const next = require('next');
        
        const nextApp = next({
            dev: false,
            dir: path.join(__dirname, '..'),
            conf: {
                distDir: '.next'
            }
        });
        
        const handle = nextApp.getRequestHandler();
        
        await nextApp.prepare();
        
        return new Promise((resolve) => {
            const server = createServer((req, res) => {
                const parsedUrl = parse(req.url, true);
                handle(req, res, parsedUrl);
            });
            
            server.listen(0, '127.0.0.1', () => {
                const port = server.address().port;
                console.log('✓ Next.js server started on port:', port);
                nextServer = server;
                resolve(port);
            });
        });
    } else {
        throw new Error('Next.js standalone server not found. Run: npm run build');
    }
}

function createWindow(serverPort) {
    const iconPath = path.join(__dirname, '../public', 'icon-marialis.ico');
    
    let icon = null;
    if (fs.existsSync(iconPath)) {
        icon = nativeImage.createFromPath(iconPath);
    }
    
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 700,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            devTools: true,
        },
        icon: icon,
        title: 'Marialis',
        backgroundColor: '#0a0a0a',
        show: false,
        autoHideMenuBar: true, // Ocultar barra de menu
    });

    // Remover menu completamente
    mainWindow.setMenu(null);

    // Interceptar navegação para prevenir que abra em navegador externo
    mainWindow.webContents.setWindowOpenHandler(() => {
        return { action: 'deny' };
    });

    mainWindow.once('ready-to-show', () => {
        console.log('✓ Window ready');
        mainWindow.show();
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
        if (nextServer) {
            nextServer.close();
        }
    });

    return mainWindow;
}

async function initApp() {
    console.log('\n=== Marialis Control ===');
    console.log('Development mode:', isDev);

    if (isDev) {
        // Em desenvolvimento, conectar ao servidor Next.js dev
        const port = 3000;
        const window = createWindow(port);
        console.log('\nDEV mode - connecting to Next.js dev server...');
        console.log('Make sure to run: npm run dev');
        await window.loadURL('http://localhost:3000');
        window.webContents.openDevTools();
    } else {
        // Em produção, iniciar servidor Next.js standalone
        console.log('\nStarting Next.js server...');
        try {
            const port = await startNextServer();
            const window = createWindow(port);
            const startUrl = `http://127.0.0.1:${port}`;
            console.log('Loading app from:', startUrl);
            
            await window.loadURL(startUrl);
            
            // Comentar em produção final
            // window.webContents.openDevTools();
            
            window.webContents.on('did-finish-load', () => {
                console.log('✓ Page loaded');
            });
            
            window.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
                console.error('✗ Failed to load:', errorCode, errorDescription, validatedURL);
            });
        } catch (error) {
            console.error('✗ Failed to start:', error);
            app.quit();
        }
    }
}

app.whenReady().then(initApp);

app.on('window-all-closed', () => {
    if (nextServer) {
        nextServer.close();
    }
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        initApp();
    }
});
