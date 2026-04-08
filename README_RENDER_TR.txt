FIRATFLIX Render hazır paket

Bu paket Render Web Service için hazırlandı.

1) Bu klasörü GitHub repo olarak yükle.
2) Render Dashboard > New > Blueprint veya New > Web Service seç.
3) Eğer Blueprint ile kurarsan render.yaml otomatik okunur.
4) Eğer elle kurarsan:
   - Runtime: Node
   - Build Command: npm install
   - Start Command: npm start
5) Environment variable olarak istersen bunları değiştir:
   - DEFAULT_PLAYLIST_URL
   - DEFAULT_EPG_URL
   - DEFAULT_SOURCE_LABEL
   - START_ROUTE
6) Deploy bittikten sonra onrender.com linkini aç.

Notlar:
- Bu servis /proxy endpoint'i ile M3U/M3U8/XML isteklerini Render üstünden geçirir.
- Uygulama açılışta varsayılan kaynağı runtime-config.js ile enjekte eder.
- Eğer upstream panel Render IP'lerini engelliyorsa yine kaynak hatası alabilirsin.
