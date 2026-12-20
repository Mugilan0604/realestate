# UrbanNest — Multi-City Real Estate UI (Next.js)

Frontend from the architecture plan. Runs standalone on seeded data (4 cities × 8 properties); changes persist in
browser localStorage. `lib/api.ts` is the typed client for the FastAPI backend (set `NEXT_PUBLIC_API_URL`).

    cd web && npm install && npm run dev      # http://localhost:3000

- Public: `/`, `/{city}`, `/property/{id}`, floating chatbot (rule-based slot-filling FSM, `lib/chat.ts`)
- Admin: `/admin/login` (admin@demo.com / admin123) → dashboard, properties CRUD, enquiries, cities
