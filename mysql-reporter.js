const mysql = require('mysql2/promise');

class MySQLReporter {
  constructor() {
    this.connectionConfig = {
      host: 'localhost',
      user: 'root', 
      password: 'servicenow',
      database: 'playwright_dashboard'
    };
    const now = new Date();
    const timestamp = now.toISOString().replace(/T/, '_').replace(/\..+/, '').replace(/:/g, '-');
    this.executionId = `RUN_${timestamp}`;

    console.log(`🆔 ID de Ejecución generado: ${this.executionId}`);
  }

  async onTestEnd(test, result) {
    if (result.status === 'skipped') return;

    let connection;
    try {
      connection = await mysql.createConnection(this.connectionConfig);
      const query = `
        INSERT INTO test_results 
        (execution_id, test_name, project_name, status, duration_ms, error_message) 
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      
      const errorMessage = result.error ? result.error.message?.replace(/\u001b\[.*?m/g, '') : null;
      
      const values = [
        this.executionId,
        test.title,
        test.parent.project().name || 'default',
        result.status,
        result.duration,
        errorMessage
      ];

      await connection.execute(query, values);
    } catch (error) {
      console.error('Error MySQL:', error);
    } finally {
      if (connection) await connection.end();
    }
  }
}
module.exports = MySQLReporter;