# Personal Evaluation System

## 🚀 วิธีการรันระบบ (Docker Compose)

1. ติดตั้ง Docker และ Docker Compose บนเครื่อง
2. รันคำสั่งนี้ใน Terminal เพื่อเริ่มระบบทั้งหมด:
   `docker compose up -d --build`
3. ระบบจะทำงานที่พอร์ต 80 (เข้าถึงได้ผ่าน http://localhost)

## 🩺 การตรวจสอบสถานะ (Health & Logs)

- ตรวจสอบ Health: `curl http://localhost/api/system/health`
- ดู Log ของ API: `docker compose logs api1` หรือ `docker logs <container_id>`

## ⚡ การทดสอบโหลด (Load Test ด้วย Autocannon)

รันคำสั่งนี้เพื่อยิงโหลดทดสอบ:
`npx autocannon -c 100 -d 10 http://localhost/api/system/health`

## 💾 การสำรองข้อมูลฐานข้อมูล (Backup / pg_dump)

รันคำสั่งนี้เพื่อ Dump ข้อมูลออกมาเป็นไฟล์:
`docker exec -t $(docker ps -q -f name=postgres) pg_dump -U postgres eval_db > backup_eval_db.sql`
