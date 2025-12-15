import { MongoMemoryServer } from 'mongodb-memory-server';
import { Connection, connect } from 'mongoose';

/**
 * Helper para gestionar MongoDB en memoria durante tests E2E
 * Evita tocar la base de datos real
 */
export class MongoMemoryServerHelper {
  private static mongod: MongoMemoryServer;
  private static connection: Connection;

  /**
   * Inicia MongoDB en memoria y retorna la URI de conexión
   */
  static async start(): Promise<string> {
    this.mongod = await MongoMemoryServer.create({
      instance: {
        dbName: 'shop-api-test',
      },
    });

    const uri = this.mongod.getUri();
    this.connection = (await connect(uri)).connection;

    return uri;
  }

  /**
   * Limpia todas las colecciones de la base de datos
   */
  static async cleanup(): Promise<void> {
    if (this.connection) {
      const collections = this.connection.collections;
      for (const key in collections) {
        await collections[key].deleteMany({});
      }
    }
  }

  /**
   * Cierra la conexión y detiene el servidor MongoDB en memoria
   */
  static async stop(): Promise<void> {
    if (this.connection) {
      await this.connection.close();
    }
    if (this.mongod) {
      await this.mongod.stop();
    }
  }

  /**
   * Obtiene la conexión actual
   */
  static getConnection(): Connection {
    return this.connection;
  }
}
