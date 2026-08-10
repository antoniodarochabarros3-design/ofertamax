OFERTAMAX V7 — BANCO DE DADOS SQLITE

Agora os produtos são armazenados em data/ofertamax.db usando SQLite.
O painel continua com login e upload de imagens.

INSTALAÇÃO:
1. Instale Node.js.
2. npm install
3. Configure ADMIN_EMAIL e ADMIN_PASSWORD_SHA256.
4. npm start
5. Site: http://localhost:3000
6. Login: http://localhost:3000/login.html

O banco é criado automaticamente na primeira execução.
Faça backup de data/ofertamax.db e uploads/.

A V7 é uma base para produção, mas antes de publicar recomenda-se HTTPS, rate limiting, armazenamento de imagens externo, backups automáticos e uma política de sessão mais robusta.
