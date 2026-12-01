const { execFileSync } = require("node:child_process");

async function main() {
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error("Set DEMO_PASSWORD with at least 12 characters.");
  }

  let bcrypt;
  try {
    bcrypt = require("bcrypt");
  } catch (error) {
    if (error.code !== "MODULE_NOT_FOUND") throw error;
    bcrypt = require("bcryptjs");
  }

  const hash = await bcrypt.hash(password, 12);
  const quote = (value) => "'" + value.replace(/'/g, "''") + "'";

  const accounts = [
    ["Demo Student", "demo-student@example.com", "student"],
    ["Demo Instructor", "demo-instructor@example.com", "instructor"],
    ["Demo Admin", "demo-admin@example.com", "admin"],
  ];

  let sql = "BEGIN;\n";

  for (const [name, email, role] of accounts) {
    sql += `
      INSERT INTO users (full_name, email, password_hash)
      SELECT ${quote(name)}, ${quote(email)}, ${quote(hash)}
      WHERE NOT EXISTS (
        SELECT 1 FROM users WHERE lower(email) = ${quote(email)}
      );

      INSERT INTO user_roles (user_id, role_id)
      SELECT u.id, r.id
      FROM users u CROSS JOIN roles r
      WHERE lower(u.email) = ${quote(email)}
        AND r.name IN ('student', ${quote(role)})
      ON CONFLICT DO NOTHING;
    `;
  }

  sql += `
    COMMIT;
    SELECT u.email, string_agg(r.name, ', ' ORDER BY r.name) AS roles
    FROM users u
    JOIN user_roles ur ON ur.user_id = u.id
    JOIN roles r ON r.id = ur.role_id
    WHERE u.email IN (
      'demo-student@example.com',
      'demo-instructor@example.com',
      'demo-admin@example.com'
    )
    GROUP BY u.email ORDER BY u.email;
  `;

  execFileSync("sudo", [
    "docker", "exec", "-i", "lms-ai_postgres_1",
    "sh", "-c",
    'psql -X -P pager=off -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d lms_setup_check',
  ], {
    input: sql,
    stdio: ["pipe", "inherit", "inherit"],
  });

  console.log("Demo accounts ready in lms_setup_check.");
  console.log("Existing account passwords were preserved.");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
