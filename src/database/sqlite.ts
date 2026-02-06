import * as SQLite from "expo-sqlite";
import { logger } from "../debug/logger";

const DATABASE_NAME = "aidconnect.db";

export interface Incident {
  id?: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "in-progress" | "resolved" | "closed";
  imageUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Report {
  id?: string;
  incidentId: string;
  userId: string;
  description: string;
  status: "pending" | "verified" | "rejected";
  evidence?: string;
  createdAt: number;
  updatedAt: number;
}

let db: SQLite.SQLiteDatabase | null = null;

export const initializeDatabase = async (): Promise<void> => {
  try {
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    logger.info("Database connection established");

    await createTables();
    logger.info("Database initialized successfully");
  } catch (error) {
    logger.error("Failed to initialize database", error);
    throw error;
  }
};

const createTables = async (): Promise<void> => {
  if (!db) throw new Error("Database not initialized");

  try {
    // Incidents table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS incidents (
        id TEXT PRIMARY KEY,
        userId TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        severity TEXT NOT NULL,
        status TEXT NOT NULL,
        imageUrl TEXT,
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL,
        FOREIGN KEY(userId) REFERENCES users(id)
      );
    `);

    // Reports table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        incidentId TEXT NOT NULL,
        userId TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL,
        evidence TEXT,
        createdAt INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL,
        FOREIGN KEY(incidentId) REFERENCES incidents(id),
        FOREIGN KEY(userId) REFERENCES users(id)
      );
    `);

    // Create indexes for better query performance
    await db.execAsync(`
      CREATE INDEX IF NOT EXISTS idx_incidents_userId ON incidents(userId);
      CREATE INDEX IF NOT EXISTS idx_incidents_status ON incidents(status);
      CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);
      CREATE INDEX IF NOT EXISTS idx_incidents_category ON incidents(category);
      CREATE INDEX IF NOT EXISTS idx_reports_incidentId ON reports(incidentId);
      CREATE INDEX IF NOT EXISTS idx_reports_userId ON reports(userId);
      CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
    `);

    logger.info("Tables and indexes created successfully");
  } catch (error) {
    logger.error("Failed to create tables", error);
    throw error;
  }
};

// ============ INCIDENT OPERATIONS ============

export const createIncident = async (incident: Incident): Promise<Incident> => {
  if (!db) throw new Error("Database not initialized");

  try {
    const id = Math.random().toString(36).substring(2, 15);
    const now = Date.now();

    await db.runAsync(
      `INSERT INTO incidents (id, userId, title, description, category, latitude, longitude, severity, status, imageUrl, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        incident.userId,
        incident.title,
        incident.description,
        incident.category,
        incident.latitude,
        incident.longitude,
        incident.severity,
        incident.status,
        incident.imageUrl || null,
        now,
        now,
      ],
    );

    logger.info(`Incident created: ${id}`);
    return { ...incident, id, createdAt: now, updatedAt: now };
  } catch (error) {
    logger.error("Failed to create incident", error);
    throw error;
  }
};

export const getIncident = async (id: string): Promise<Incident | null> => {
  if (!db) throw new Error("Database not initialized");

  try {
    const result = await db.getFirstAsync<Incident>(
      `SELECT * FROM incidents WHERE id = ?`,
      [id],
    );
    return result || null;
  } catch (error) {
    logger.error("Failed to get incident", error);
    throw error;
  }
};

export const getIncidents = async (
  userId?: string,
  status?: string,
  category?: string,
): Promise<Incident[]> => {
  if (!db) throw new Error("Database not initialized");

  try {
    let query = `SELECT * FROM incidents WHERE 1=1`;
    const params: any[] = [];

    if (userId) {
      query += ` AND userId = ?`;
      params.push(userId);
    }
    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }
    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }

    query += ` ORDER BY createdAt DESC`;

    const results = await db.getAllAsync<Incident>(query, params);
    return results;
  } catch (error) {
    logger.error("Failed to get incidents", error);
    throw error;
  }
};

export const getNearbyIncidents = async (
  latitude: number,
  longitude: number,
  radiusKm: number = 5,
): Promise<Incident[]> => {
  if (!db) throw new Error("Database not initialized");

  try {
    // Simple distance calculation (Haversine formula approximation)
    const results = await db.getAllAsync<Incident>(
      `SELECT * FROM incidents WHERE 
       (latitude BETWEEN ? AND ?) AND 
       (longitude BETWEEN ? AND ?)
       ORDER BY createdAt DESC`,
      [
        latitude - radiusKm / 111,
        latitude + radiusKm / 111,
        longitude - radiusKm / (111 * Math.cos(latitude * (Math.PI / 180))),
        longitude + radiusKm / (111 * Math.cos(latitude * (Math.PI / 180))),
      ],
    );
    return results;
  } catch (error) {
    logger.error("Failed to get nearby incidents", error);
    throw error;
  }
};

export const updateIncident = async (
  id: string,
  updates: Partial<Incident>,
): Promise<Incident> => {
  if (!db) throw new Error("Database not initialized");

  try {
    const incident = await getIncident(id);
    if (!incident) throw new Error("Incident not found");

    const updatedAt = Date.now();
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updates).forEach(([key, value]) => {
      if (key !== "id" && key !== "createdAt") {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    fields.push("updatedAt = ?");
    values.push(updatedAt);
    values.push(id);

    await db.runAsync(
      `UPDATE incidents SET ${fields.join(", ")} WHERE id = ?`,
      values,
    );

    logger.info(`Incident updated: ${id}`);
    const updated = await getIncident(id);
    return updated!;
  } catch (error) {
    logger.error("Failed to update incident", error);
    throw error;
  }
};

export const deleteIncident = async (id: string): Promise<void> => {
  if (!db) throw new Error("Database not initialized");

  try {
    // Delete associated reports first
    await db.runAsync(`DELETE FROM reports WHERE incidentId = ?`, [id]);

    await db.runAsync(`DELETE FROM incidents WHERE id = ?`, [id]);
    logger.info(`Incident deleted: ${id}`);
  } catch (error) {
    logger.error("Failed to delete incident", error);
    throw error;
  }
};

// ============ REPORT OPERATIONS ============

export const createReport = async (report: Report): Promise<Report> => {
  if (!db) throw new Error("Database not initialized");

  try {
    const id = Math.random().toString(36).substring(2, 15);
    const now = Date.now();

    await db.runAsync(
      `INSERT INTO reports (id, incidentId, userId, description, status, evidence, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        report.incidentId,
        report.userId,
        report.description,
        report.status,
        report.evidence || null,
        now,
        now,
      ],
    );

    logger.info(`Report created: ${id}`);
    return { ...report, id, createdAt: now, updatedAt: now };
  } catch (error) {
    logger.error("Failed to create report", error);
    throw error;
  }
};

export const getReport = async (id: string): Promise<Report | null> => {
  if (!db) throw new Error("Database not initialized");

  try {
    const result = await db.getFirstAsync<Report>(
      `SELECT * FROM reports WHERE id = ?`,
      [id],
    );
    return result || null;
  } catch (error) {
    logger.error("Failed to get report", error);
    throw error;
  }
};

export const getReports = async (
  incidentId?: string,
  userId?: string,
  status?: string,
): Promise<Report[]> => {
  if (!db) throw new Error("Database not initialized");

  try {
    let query = `SELECT * FROM reports WHERE 1=1`;
    const params: any[] = [];

    if (incidentId) {
      query += ` AND incidentId = ?`;
      params.push(incidentId);
    }
    if (userId) {
      query += ` AND userId = ?`;
      params.push(userId);
    }
    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }

    query += ` ORDER BY createdAt DESC`;

    const results = await db.getAllAsync<Report>(query, params);
    return results;
  } catch (error) {
    logger.error("Failed to get reports", error);
    throw error;
  }
};

export const updateReport = async (
  id: string,
  updates: Partial<Report>,
): Promise<Report> => {
  if (!db) throw new Error("Database not initialized");

  try {
    const report = await getReport(id);
    if (!report) throw new Error("Report not found");

    const updatedAt = Date.now();
    const fields: string[] = [];
    const values: any[] = [];

    Object.entries(updates).forEach(([key, value]) => {
      if (key !== "id" && key !== "createdAt") {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    });

    fields.push("updatedAt = ?");
    values.push(updatedAt);
    values.push(id);

    await db.runAsync(
      `UPDATE reports SET ${fields.join(", ")} WHERE id = ?`,
      values,
    );

    logger.info(`Report updated: ${id}`);
    const updated = await getReport(id);
    return updated!;
  } catch (error) {
    logger.error("Failed to update report", error);
    throw error;
  }
};

export const deleteReport = async (id: string): Promise<void> => {
  if (!db) throw new Error("Database not initialized");

  try {
    await db.runAsync(`DELETE FROM reports WHERE id = ?`, [id]);
    logger.info(`Report deleted: ${id}`);
  } catch (error) {
    logger.error("Failed to delete report", error);
    throw error;
  }
};

// ============ STATISTICS ============

export const getIncidentStats = async (): Promise<{
  total: number;
  bySeverity: Record<string, number>;
  byStatus: Record<string, number>;
}> => {
  if (!db) throw new Error("Database not initialized");

  try {
    const totalResult = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM incidents`,
    );

    const severityResults = await db.getAllAsync<{
      severity: string;
      count: number;
    }>(`SELECT severity, COUNT(*) as count FROM incidents GROUP BY severity`);

    const statusResults = await db.getAllAsync<{
      status: string;
      count: number;
    }>(`SELECT status, COUNT(*) as count FROM incidents GROUP BY status`);

    const bySeverity: Record<string, number> = {};
    severityResults.forEach((item) => {
      bySeverity[item.severity] = item.count;
    });

    const byStatus: Record<string, number> = {};
    statusResults.forEach((item) => {
      byStatus[item.status] = item.count;
    });

    return {
      total: totalResult?.count || 0,
      bySeverity,
      byStatus,
    };
  } catch (error) {
    logger.error("Failed to get incident statistics", error);
    throw error;
  }
};

export const getDatabase = (): SQLite.SQLiteDatabase | null => {
  return db;
};
