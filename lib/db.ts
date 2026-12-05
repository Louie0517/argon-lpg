import "server-only";
import mysql from "mysql2/promise";

export const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 5,
    port: Number(process.env.DB_PORT || "3306"),
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2" } : undefined,
});
