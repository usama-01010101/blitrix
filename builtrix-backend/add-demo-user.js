const bcrypt = require('bcryptjs');
const { query } = require('./src/config/database');

async function addDemoUser() {
  try {
    console.log('Adding demo user...');
    
    // Check if demo user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = $1',
      ['demo@builtrix.com']
    );

    if (existingUser.rows.length > 0) {
      console.log('Demo user already exists!');
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash('Password123!', 10);

    // Create the demo user
    const result = await query(
      'INSERT INTO users (first_name, last_name, email, password_hash, created_at, updated_at) VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) RETURNING id, email, first_name, last_name',
      ['Demo', 'User', 'demo@builtrix.com', hashedPassword]
    );

    const user = result.rows[0];
    console.log('Demo user created successfully:', {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name
    });

    process.exit(0);
  } catch (error) {
    console.error('Error adding demo user:', error);
    process.exit(1);
  }
}

addDemoUser();
