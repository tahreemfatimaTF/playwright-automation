// Public demo credentials from The Internet website; never put real secrets here.
module.exports = {
  valid: { username: 'tomsmith', password: 'SuperSecretPassword!' },
  invalid: [
    { id: 'TC04', name: 'invalid username', username: 'unknown_demo_user', password: 'SuperSecretPassword!', message: 'Your username is invalid!' },
    { id: 'TC05', name: 'invalid password', username: 'tomsmith', password: 'incorrect-demo-pass', message: 'Your password is invalid!' },
    { id: 'TC06', name: 'empty username and password', username: '', password: '', message: 'Your username is invalid!' },
    { id: 'TC07', name: 'empty password', username: 'tomsmith', password: '', message: 'Your password is invalid!' }
  ]
};
