// shell_check.py 用的射線掃描（見那個檔案開頭的說明）。輸入：場景三角形、視點、擋視線的房子外框；輸出：一公尺一格的「看到背面」清單。
// 只畫單面的三角形從背面看不到，遊戲裡會直接看穿它：這裡每條視線同時找「最近的看得見的面」和「比它更近的背面」。
// gcc -O3 -march=native -ffast-math -pthread shell_scan.c -lm -o shell_scan ；shell_scan 資料夾 寬 高 執行緒數
#include <math.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <xmmintrin.h>

typedef struct { float v0[3], e1[3], e2[3]; int32_t b, col; } Tri;          // b：第幾批，最高位元 = 兩面都看得到；col：顏色
typedef struct { float lo[3]; int32_t a; float hi[3]; int32_t n; } Node;    // n > 0：葉子，三角形 a..a+n；n == 0：左右兩個子節點是 a、a+1
#define TWO 0x40000000
#define SP 0x10000000                                                       // 特別的種類：SP + 1 破洞、SP + 2 + k 看穿第 k 棟
static Tri *T; static Node *N; static int nT, nN;
static float *V; static int nV;                                             // 視點：px py pz tx ty tz fov kind
static float *O; static int nO;                                             // 外框：每一筆 [n, top, x, z, x, z…]，固定 66 格
static int W = 160, H = 90;
static float *cen;

static void *rd(const char *dir, const char *f, size_t sz, int *n) {
  char p[512]; snprintf(p, 512, "%s/%s", dir, f); FILE *h = fopen(p, "rb"); if (!h) { *n = 0; return NULL; }
  fseek(h, 0, SEEK_END); long L = ftell(h); rewind(h); void *d = malloc(L + 16); if (fread(d, 1, L, h) != (size_t)L) exit(2); fclose(h); *n = (int)(L / sz); return d;
}

// ---------- BVH（分箱 SAH）
static int *ord;
static void bound(int a, int n, float *lo, float *hi) {
  for (int k = 0; k < 3; k++) lo[k] = 1e30f, hi[k] = -1e30f;
  for (int i = a; i < a + n; i++) { const Tri *t = &T[ord[i]]; for (int k = 0; k < 3; k++) { float p = t->v0[k], q = p + t->e1[k], r = p + t->e2[k], mn = fminf(p, fminf(q, r)), mx = fmaxf(p, fmaxf(q, r)); if (mn < lo[k]) lo[k] = mn; if (mx > hi[k]) hi[k] = mx; } }
}
static float area(const float *lo, const float *hi) { float x = hi[0] - lo[0], y = hi[1] - lo[1], z = hi[2] - lo[2]; return x < 0 ? 0 : x * y + y * z + z * x; }
static void build(int ni, int a, int n) {
  Node *nd = &N[ni]; bound(a, n, nd->lo, nd->hi);
  if (n <= 3) { nd->a = a; nd->n = n; return; }
  float cl[3] = {1e30f, 1e30f, 1e30f}, ch[3] = {-1e30f, -1e30f, -1e30f};
  for (int i = a; i < a + n; i++) for (int k = 0; k < 3; k++) { float c = cen[ord[i] * 3 + k]; if (c < cl[k]) cl[k] = c; if (c > ch[k]) ch[k] = c; }
  int ax = 0; for (int k = 1; k < 3; k++) if (ch[k] - cl[k] > ch[ax] - cl[ax]) ax = k;
  int m = a + n / 2; float ex = ch[ax] - cl[ax];
  if (ex > 1e-6f) {
    enum { B = 16 }; int cnt[B] = {0}; float bl[B][3], bh[B][3]; for (int b = 0; b < B; b++) for (int k = 0; k < 3; k++) bl[b][k] = 1e30f, bh[b][k] = -1e30f;
    float s = B * 0.9999f / ex;
    for (int i = a; i < a + n; i++) { const Tri *t = &T[ord[i]]; int b = (int)((cen[ord[i] * 3 + ax] - cl[ax]) * s); cnt[b]++; for (int k = 0; k < 3; k++) { float p = t->v0[k], q = p + t->e1[k], r = p + t->e2[k], mn = fminf(p, fminf(q, r)), mx = fmaxf(p, fmaxf(q, r)); if (mn < bl[b][k]) bl[b][k] = mn; if (mx > bh[b][k]) bh[b][k] = mx; } }
    float best = 1e30f, ra[B]; int bi = -1, c = 0; float lo[3], hi[3];
    for (int k = 0; k < 3; k++) lo[k] = 1e30f, hi[k] = -1e30f;
    for (int b = B - 1; b > 0; b--) { c += cnt[b]; for (int k = 0; k < 3; k++) { lo[k] = fminf(lo[k], bl[b][k]); hi[k] = fmaxf(hi[k], bh[b][k]); } ra[b] = area(lo, hi) * c; }
    c = 0; for (int k = 0; k < 3; k++) lo[k] = 1e30f, hi[k] = -1e30f;
    for (int b = 0; b < B - 1; b++) { c += cnt[b]; for (int k = 0; k < 3; k++) { lo[k] = fminf(lo[k], bl[b][k]); hi[k] = fmaxf(hi[k], bh[b][k]); } float q = area(lo, hi) * c + ra[b + 1]; if (c && c < n && q < best) { best = q; bi = b; } }
    if (bi >= 0) { int i = a, j = a + n - 1; while (i <= j) { int b = (int)((cen[ord[i] * 3 + ax] - cl[ax]) * s); if (b <= bi) i++; else { int q = ord[i]; ord[i] = ord[j]; ord[j--] = q; } } if (i > a && i < a + n) m = i; }
  }
  int l = nN; nN += 2; nd->a = l; nd->n = 0; build(l, a, m - a); build(l + 1, m, a + n - m);
}

// ---------- 一條視線：vis = 最近看得見的面，bk = 比它近的背面
typedef struct { float t; int tri; } Hit;
static void trace(const float *o, const float *d, float tmax, Hit *vis, Hit *bk) {
  vis->t = tmax; vis->tri = -1; bk->t = 1e30f; bk->tri = -1;
  __m128 O4 = _mm_set_ps(0, o[2], o[1], o[0]); float iv[3]; for (int k = 0; k < 3; k++) iv[k] = 1.0f / (fabsf(d[k]) < 1e-9f ? 1e-9f : d[k]);
  __m128 I4 = _mm_set_ps(0, iv[2], iv[1], iv[0]);
  int st[96], sp = 0; st[sp++] = 0;
  while (sp) {
    const Node *n = &N[st[--sp]];
    if (n->n) {
      for (int i = n->a; i < n->a + n->n; i++) {
        const Tri *t = &T[i]; const float *e1 = t->e1, *e2 = t->e2;
        float px = d[1] * e2[2] - d[2] * e2[1], py = d[2] * e2[0] - d[0] * e2[2], pz = d[0] * e2[1] - d[1] * e2[0], det = e1[0] * px + e1[1] * py + e1[2] * pz;
        if (fabsf(det) < 1e-12f) continue;
        float iD = 1.0f / det, sx = o[0] - t->v0[0], sy = o[1] - t->v0[1], sz = o[2] - t->v0[2], u = (sx * px + sy * py + sz * pz) * iD; if (u < 0 || u > 1) continue;
        float qx = sy * e1[2] - sz * e1[1], qy = sz * e1[0] - sx * e1[2], qz = sx * e1[1] - sy * e1[0], v = (d[0] * qx + d[1] * qy + d[2] * qz) * iD; if (v < 0 || u + v > 1) continue;
        float h = (e2[0] * qx + e2[1] * qy + e2[2] * qz) * iD; if (h < 0.15f) continue;
        if (det > 0 || (t->b & TWO)) { if (h < vis->t) { vis->t = h; vis->tri = i; } }
        else if (h < bk->t) { bk->t = h; bk->tri = i; }
      }
      continue;
    }
    float tn[2]; int ok[2];
    for (int c = 0; c < 2; c++) {
      const Node *m = &N[n->a + c]; __m128 a = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(m->lo), O4), I4), b = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(m->hi), O4), I4), mn = _mm_min_ps(a, b), mx = _mm_max_ps(a, b);
      float A[4], Z[4]; _mm_storeu_ps(A, mn); _mm_storeu_ps(Z, mx);
      float x = fmaxf(A[0], fmaxf(A[1], A[2])), y = fminf(Z[0], fminf(Z[1], Z[2])); tn[c] = x; ok[c] = y >= fmaxf(x, 0) && x < vis->t;
    }
    if (ok[0] && ok[1]) { int f = tn[1] < tn[0]; st[sp++] = n->a + !f; st[sp++] = n->a + f; } else if (ok[0]) st[sp++] = n->a; else if (ok[1]) st[sp++] = n->a + 1;
  }
}

// ---------- 統計：一公尺一格、分批次
typedef struct { int32_t x, y, z, b; int32_t view, cur, pix, wide, sky, best, bestv; float gap, nx, ny, nz, dist; } Cell;
typedef struct { Cell *c; int cap, n; } Map;
static Cell *get(Map *m, int x, int y, int z, int b) {
  if (m->n * 2 > m->cap) { Map q = { calloc(m->cap * 2, sizeof(Cell)), m->cap * 2, 0 }; for (int i = 0; i < m->cap; i++) if (m->c[i].b) { Cell *s = &m->c[i]; unsigned h = (unsigned)(s->x * 73856093 ^ s->y * 19349663 ^ s->z * 83492791 ^ s->b * 2654435) % q.cap; while (q.c[h].b) h = (h + 1) % q.cap; q.c[h] = *s; q.n++; } free(m->c); *m = q; }
  unsigned h = (unsigned)(x * 73856093 ^ y * 19349663 ^ z * 83492791 ^ b * 2654435) % m->cap;
  for (;; h = (h + 1) % m->cap) { Cell *c = &m->c[h]; if (!c->b) { memset(c, 0, sizeof *c); c->x = x; c->y = y; c->z = z; c->b = b; c->view = -1; m->n++; return c; } if (c->x == x && c->y == y && c->z == z && c->b == b) return c; }
}
static void hitc(Cell *c, int view, int wide, int sky, float gap, float dist, const float *n) {
  if (c->view != view) { c->view = view; c->cur = 0; }
  c->pix++; if (wide) { c->wide++; c->cur++; c->sky += sky; c->gap += gap < 60 ? gap : 60; c->dist += dist; if (n) { c->nx += n[0]; c->ny += n[1]; c->nz += n[2]; } if (c->cur > c->best) { c->best = c->cur; c->bestv = view; } }
}
typedef struct { Map m; long rays; int *per; } Ctx;
static int nextv, step = 1; static int *perView;                            // step：每幾個點掃一個（改到一半先快看）
static void *work(void *arg) {
  Ctx *C = arg; int near_[512];
  for (;;) {
    int v = __sync_fetch_and_add(&nextv, 1); if (v >= nV) return NULL; if (v / 8 % step) continue;
    const float *p = &V[v * 8]; float f[3] = { p[3] - p[0], p[4] - p[1], p[5] - p[2] }, l = sqrtf(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]); for (int k = 0; k < 3; k++) f[k] /= l;
    if (p[7] > 0.5f) { float q[3] = { -f[0], -f[1], -f[2] }; Hit a, b; trace(p + 3, q, l, &a, &b); if (a.tri >= 0 || b.tri >= 0) { perView[v] = -1; continue; } }   // 跟拍鏡頭跟人之間隔著東西：鏡頭在房子裡面，本來就是要看穿才看得到人，不算
    float rl = sqrtf(f[0] * f[0] + f[2] * f[2]); if (rl < 1e-4f) rl = 1e-4f; float r[3] = { -f[2] / rl, 0, f[0] / rl }, u[3] = { r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0] };
    float th = tanf(p[6] * 0.5f * (float)M_PI / 180), ta = th * W / H; int bad = 0;
    int nn = 0; for (int i = 0; i < nO && nn < 512; i++) { const float *q = &O[i * 68]; float dx = q[2] - p[0], dz = q[3] - p[2]; if (dx * dx + dz * dz < (90 + q[1 + 3]) * (90 + q[1 + 3])) near_[nn++] = i; }
    for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) {
      float a = ((i + 0.5f) / W * 2 - 1) * ta, b = (1 - (j + 0.5f) / H * 2) * th, d[3]; for (int k = 0; k < 3; k++) d[k] = f[k] + r[k] * a + u[k] * b;
      float L = sqrtf(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]); for (int k = 0; k < 3; k++) d[k] /= L;
      Hit vis, bk; trace(p, d, 400, &vis, &bk); C->rays++;
      if (bk.tri >= 0 && bk.t < vis.t - 0.004f && bk.t > 0.9f && bk.t < 75) {
        const Tri *t = &T[bk.tri]; float g = vis.t - bk.t; int wide = g > 0.12f; float n[3] = { t->e1[1] * t->e2[2] - t->e1[2] * t->e2[1], t->e1[2] * t->e2[0] - t->e1[0] * t->e2[2], t->e1[0] * t->e2[1] - t->e1[1] * t->e2[0] }, m = sqrtf(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]); if (m > 0) for (int k = 0; k < 3; k++) n[k] /= m;
        hitc(get(&C->m, (int)floorf(p[0] + d[0] * bk.t), (int)floorf(p[1] + d[1] * bk.t), (int)floorf(p[2] + d[2] * bk.t), (t->b & ~TWO) + 1), v, wide, vis.tri < 0, g, bk.t, n); bad += wide;
      }
      if (vis.tri < 0 && d[1] < -0.03f && p[1] - 0 < 60) hitc(get(&C->m, (int)floorf(p[0] + d[0] * 3), (int)floorf(p[1] + d[1] * 3), (int)floorf(p[2] + d[2] * 3), SP + 1), v, 1, 1, 60, 3, NULL);     // 地平線以下看到天空：破洞
      if ((i % 3 == 1) && (j % 3 == 1)) for (int q = 0; q < nn; q++) {                      // 穿過整棟房子
        const float *o = &O[near_[q] * 68], dxz = d[0] * d[0] + d[2] * d[2]; float cx = o[2] - p[0], cz = o[3] - p[2], cr = cx * d[2] - cz * d[0]; if (cr * cr > o[4] * o[4] * dxz || cx * d[0] + cz * d[2] < -o[4]) continue;
        int n = (int)o[0]; float t0 = 1e30f, t1 = -1e30f; int cnt = 0;
        for (int e = 0, h = n - 1; e < n; h = e++) { float ax = o[5 + h * 2] - p[0], az = o[6 + h * 2] - p[2], bx = o[5 + e * 2] - o[5 + h * 2], bz = o[6 + e * 2] - o[6 + h * 2], den = d[0] * bz - d[2] * bx; if (fabsf(den) < 1e-9f) continue; float t = (ax * bz - az * bx) / den, s = (ax * d[2] - az * d[0]) / den; if (s < 0 || s >= 1) continue; cnt++; if (t < t0) t0 = t; if (t > t1) t1 = t; }
        if (cnt != 2 || t0 < 0.3f || t0 > 75) continue;
        float te = t0, tx = t1, top = o[1] - 0.8f; if (d[1] < 0) { float tt = (top - p[1]) / d[1]; if (tt > te) te = tt; } else if (d[1] > 0) { float tt = (top - p[1]) / d[1]; if (tt < tx) tx = tt; } else if (p[1] > top) continue;
        if (vis.t < tx) tx = vis.t; if (tx - te < 2.2f) continue;                                          // 店屋的店裡本來就比登記的外框深 75 公分
        hitc(get(&C->m, (int)floorf(p[0] + d[0] * te), (int)floorf(p[1] + d[1] * te), (int)floorf(p[2] + d[2] * te), SP + 2 + near_[q]), v, 1, vis.tri < 0, tx - te, te, NULL); bad += 3;
      }
    }
    perView[v] = bad;
  }
}
// 快照：shot.bin 裡的每個視點存一張 PPM（洋紅 = 看到背面、紅 = 貼著牆的薄片背面、淡藍 = 天空），不用開瀏覽器就看得到哪裡穿幫
static void shots(const char *dir) {
  int n; float *q = rd(dir, "shot.bin", 32, &n); unsigned char *px = malloc(W * H * 3L);
  for (int s = 0; s < n; s++) {
    const float *p = q + s * 8; float f[3] = { p[3] - p[0], p[4] - p[1], p[5] - p[2] }, l = sqrtf(f[0] * f[0] + f[1] * f[1] + f[2] * f[2]); for (int k = 0; k < 3; k++) f[k] /= l;
    float rl = sqrtf(f[0] * f[0] + f[2] * f[2]); if (rl < 1e-4f) rl = 1e-4f; float r[3] = { -f[2] / rl, 0, f[0] / rl }, u[3] = { r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0] }, th = tanf(p[6] * 0.5f * (float)M_PI / 180), ta = th * W / H;
    for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) {
      float a = ((i + 0.5f) / W * 2 - 1) * ta, b = (1 - (j + 0.5f) / H * 2) * th, d[3]; for (int k = 0; k < 3; k++) d[k] = f[k] + r[k] * a + u[k] * b; float L = sqrtf(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]); for (int k = 0; k < 3; k++) d[k] /= L;
      Hit vis, bk; trace(p, d, 900, &vis, &bk); unsigned char *o = px + (j * W + i) * 3; o[0] = 190; o[1] = 220; o[2] = 245;
      if (vis.tri >= 0) { const Tri *t = &T[vis.tri]; float m[3] = { t->e1[1] * t->e2[2] - t->e1[2] * t->e2[1], t->e1[2] * t->e2[0] - t->e1[0] * t->e2[2], t->e1[0] * t->e2[1] - t->e1[1] * t->e2[0] }, z = sqrtf(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]); float lt = z > 0 ? 0.72f + 0.28f * (m[1] * 0.6f - m[2] * 0.5f - m[0] * 0.35f) / z : 1; if (t->b & TWO && z > 0 && m[0] * d[0] + m[1] * d[1] + m[2] * d[2] > 0) lt = 1.44f - lt; for (int k = 0; k < 3; k++) { float v = ((t->col >> (8 * k)) & 255) * lt; o[k] = v > 255 ? 255 : v < 0 ? 0 : v; } }
      if (bk.tri >= 0 && bk.t < vis.t - 0.004f) { int w = vis.t - bk.t > 0.12f; o[0] = w ? 255 : 200; o[1] = w ? 0 : 60; o[2] = w ? 255 : 60; }
    }
    char nm[600]; snprintf(nm, 600, "%s/shot_%02d.ppm", dir, s); FILE *h = fopen(nm, "wb"); fprintf(h, "P6 %d %d 255\n", W, H); fwrite(px, 1, W * H * 3L, h); fclose(h);
  }
}
int main(int c, char **a) {
  const char *dir = a[1]; W = atoi(a[2]); H = atoi(a[3]); int nt = atoi(a[4]); if (getenv("KR_STEP")) step = atoi(getenv("KR_STEP"));
  Tri *src = rd(dir, "tri.bin", sizeof(Tri), &nT); V = rd(dir, "view.bin", 32, &nV); O = rd(dir, "occ.bin", 68 * 4, &nO);
  T = src; ord = malloc(nT * 4L); cen = malloc(nT * 12L); for (int i = 0; i < nT; i++) { ord[i] = i; for (int k = 0; k < 3; k++) cen[i * 3 + k] = src[i].v0[k] + (src[i].e1[k] + src[i].e2[k]) / 3; }
  N = malloc(sizeof(Node) * (2L * nT + 2)); nN = 1; build(0, 0, nT); free(cen);
  Tri *s2 = malloc(sizeof(Tri) * (long)nT); for (int i = 0; i < nT; i++) s2[i] = src[ord[i]]; free(src); free(ord); T = s2;
  if (c > 5) { shots(dir); return 0; }
  fprintf(stderr, "三角形 %d、節點 %d、視點 %d、外框 %d\n", nT, nN, nV, nO);
  perView = calloc(nV, 4); pthread_t th[16]; Ctx C[16]; for (int i = 0; i < nt; i++) { C[i].m = (Map){ calloc(1 << 16, sizeof(Cell)), 1 << 16, 0 }; C[i].rays = 0; pthread_create(&th[i], NULL, work, &C[i]); }
  char p[512]; for (int i = 0; i < nt; i++) pthread_join(th[i], NULL);
  snprintf(p, 512, "%s/cells.bin", dir); FILE *f = fopen(p, "wb"); long n = 0, rays = 0; for (int i = 0; i < nt; i++) { rays += C[i].rays; for (int k = 0; k < C[i].m.cap; k++) if (C[i].m.c[k].b) { fwrite(&C[i].m.c[k], sizeof(Cell), 1, f); n++; } } fclose(f);
  snprintf(p, 512, "%s/perview.bin", dir); f = fopen(p, "wb"); fwrite(perView, 4, nV, f); fclose(f);
  fprintf(stderr, "視線 %.0f 百萬條、格子 %ld\n", rays / 1e6, n); return 0;
}
