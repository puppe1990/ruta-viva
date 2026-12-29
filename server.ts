import 'dotenv/config'
import express, { type Request, type Response } from 'express'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createApp } from './server/app.ts'
import { createDatabase, migrateDatabase } from './server/db.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT || 3000)
const isProduction = process.env.NODE_ENV === 'production'

async function startServer() {
  const client = createDatabase()
  await migrateDatabase(client)
  const app = createApp({ client })

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite')
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const distPath = path.resolve(__dirname, 'dist')
    app.use(express.static(distPath))
    app.get('*', (req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html')
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile)
      } else {
        res.status(404).send('Build not found')
      }
    })
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ruta Viva server listening on http://localhost:${PORT}`)
  })

  const shutdown = () => {
    server.close(() => {
      client.close()
      process.exit(0)
    })
    setTimeout(() => process.exit(1), 10_000).unref()
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}

startServer().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
