// pmz: tiny zip tool for boot animations. SPDX-License-Identifier: GPL-3.0-or-later
//   pmz pack DIR OUT.zip              store (no compression) every file under DIR, desc.txt first
//   pmz unpack IN.zip DIR MAXBYTES    safely extract (stored + deflate), refuses unsafe names
//   pmz list IN.zip                   method<TAB>size<TAB>name
//   pmz cat IN.zip NAME               write one entry to stdout
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <unistd.h>

typedef unsigned char u8;
static void die(const char *m, const char *x) { fprintf(stderr, "pmz: %s%s%s\n", m, x ? ": " : "", x ? x : ""); exit(1); }
static void *xm(size_t n) { void *p = malloc(n ? n : 1); if (!p) die("out of memory", 0); return p; }

static uint32_t T[8][256];
static void crcinit(void) {
  for (uint32_t i = 0; i < 256; i++) { uint32_t c = i; for (int k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320u ^ (c >> 1) : c >> 1; T[0][i] = c; }
  for (int i = 0; i < 256; i++) for (int t = 1; t < 8; t++) T[t][i] = (T[t-1][i] >> 8) ^ T[0][T[t-1][i] & 255];
}
static uint32_t crc(uint32_t c, const u8 *p, size_t n) {
  c = ~c;
  while (n >= 8) {
    uint32_t a = c ^ (p[0] | p[1] << 8 | p[2] << 16 | (uint32_t)p[3] << 24);
    c = T[7][a & 255] ^ T[6][a >> 8 & 255] ^ T[5][a >> 16 & 255] ^ T[4][a >> 24] ^ T[3][p[4]] ^ T[2][p[5]] ^ T[1][p[6]] ^ T[0][p[7]];
    p += 8; n -= 8;
  }
  while (n--) c = c >> 8 ^ T[0][(c ^ *p++) & 255];
  return ~c;
}
static unsigned g16(const u8 *p) { return p[0] | p[1] << 8; }
static uint32_t g32(const u8 *p) { return g16(p) | (uint32_t)g16(p + 2) << 16; }
static void p16(u8 *p, unsigned v) { p[0] = v; p[1] = v >> 8; }
static void p32(u8 *p, uint32_t v) { p16(p, v); p16(p + 2, v >> 16); }

/* ---- pack ---- */
static char **names; static size_t nn, cap;
static void add(const char *s) {
  if (nn == cap) { cap = cap ? cap * 2 : 256; names = realloc(names, cap * sizeof *names); if (!names) die("out of memory", 0); }
  names[nn++] = strdup(s);
}
static void walk(const char *root, const char *rel) {
  char path[4096], r[4096];
  snprintf(path, sizeof path, "%s/%s", root, rel);
  DIR *d = opendir(path); if (!d) die("cannot open folder", path);
  struct dirent *e;
  while ((e = readdir(d))) {
    if (e->d_name[0] == '.') continue;
    if (snprintf(r, sizeof r, "%s%s%s", rel, *rel ? "/" : "", e->d_name) >= (int)sizeof r) die("path too long", 0);
    if (snprintf(path, sizeof path, "%s/%s", root, r) >= (int)sizeof path) die("path too long", 0);
    struct stat st; if (lstat(path, &st)) die("cannot read", path);
    if (S_ISDIR(st.st_mode)) walk(root, r); else if (S_ISREG(st.st_mode)) add(r);
  }
  closedir(d);
}
static int cmp(const void *a, const void *b) {
  const char *x = *(char *const *)a, *y = *(char *const *)b;
  int dx = !strcmp(x, "desc.txt"), dy = !strcmp(y, "desc.txt");
  return dx != dy ? dy - dx : strcmp(x, y);
}
static void wr(FILE *f, const void *p, size_t n) { if (n && fwrite(p, 1, n, f) != n) die("write failed (storage full?)", 0); }
static int pack(const char *dir, const char *out) {
  walk(dir, ""); if (!nn) die("nothing to pack", dir);
  if (nn > 65000) die("too many files", 0);
  qsort(names, nn, sizeof *names, cmp);
  FILE *f = fopen(out, "wb"); if (!f) die("cannot create", out);
  uint64_t off = 0; uint32_t *cr = xm(nn * 4), *sz = xm(nn * 4), *of = xm(nn * 4);
  for (size_t i = 0; i < nn; i++) {
    char p[8200]; snprintf(p, sizeof p, "%s/%s", dir, names[i]);
    FILE *in = fopen(p, "rb"); if (!in) die("cannot read", p);
    struct stat st; fstat(fileno(in), &st);
    size_t n = st.st_size, l = strlen(names[i]);
    if (off + n + l + 30 > 0x7fffffffu) die("animation is over 2 GB", 0);
    u8 *b = xm(n); if (fread(b, 1, n, in) != n) die("cannot read", p); fclose(in);
    cr[i] = crc(0, b, n); sz[i] = n; of[i] = off;
    u8 h[30] = {0}; p32(h, 0x04034b50); p16(h + 4, 10); p16(h + 12, 0x21); p32(h + 14, cr[i]); p32(h + 18, n); p32(h + 22, n); p16(h + 26, l);
    wr(f, h, 30); wr(f, names[i], l); wr(f, b, n); free(b); off += 30 + l + n;
  }
  uint64_t cd = off;
  for (size_t i = 0; i < nn; i++) {
    size_t l = strlen(names[i]);
    u8 h[46] = {0}; p32(h, 0x02014b50); p16(h + 4, 10); p16(h + 6, 10); p16(h + 14, 0x21); p32(h + 16, cr[i]); p32(h + 20, sz[i]); p32(h + 24, sz[i]); p16(h + 28, l); p32(h + 42, of[i]);
    wr(f, h, 46); wr(f, names[i], l); off += 46 + l;
  }
  u8 e[22] = {0}; p32(e, 0x06054b50); p16(e + 8, nn); p16(e + 10, nn); p32(e + 12, off - cd); p32(e + 16, cd); wr(f, e, 22);
  if (fflush(f) || fsync(fileno(f)) || fclose(f)) die("write failed (storage full?)", 0);
  return 0;
}

/* ---- inflate (RFC 1951) ---- */
typedef struct { const u8 *in; size_t n, i; uint32_t bb; int bc; u8 *out; size_t cap, o; } S;
typedef struct { short c[16], s[288]; } H;
static int bits(S *s, int n) {
  while (s->bc < n) { if (s->i >= s->n) return -1; s->bb |= (uint32_t)s->in[s->i++] << s->bc; s->bc += 8; }
  int v = s->bb & ((1u << n) - 1); s->bb >>= n; s->bc -= n; return v;
}
static int build(H *h, const u8 *l, int n) {
  short o[16]; memset(h->c, 0, sizeof h->c);
  for (int i = 0; i < n; i++) h->c[l[i]]++;
  int left = 1; for (int i = 1; i < 16; i++) { left = left * 2 - h->c[i]; if (left < 0) return -1; }
  o[1] = 0; for (int i = 1; i < 15; i++) o[i + 1] = o[i] + h->c[i];
  for (int i = 0; i < n; i++) if (l[i]) h->s[o[l[i]]++] = i;
  return 0;
}
static int sym(S *s, const H *h) {
  int code = 0, first = 0, idx = 0;
  for (int len = 1; len < 16; len++) {
    int b = bits(s, 1); if (b < 0) return -1;
    code |= b; int c = h->c[len];
    if (code - c < first) return h->s[idx + code - first];
    idx += c; first = (first + c) << 1; code <<= 1;
  }
  return -1;
}
static int inflate_(S *s) {
  static const short lb[] = {3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258}, le[] = {0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0};
  static const short db[] = {1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577}, de[] = {0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13};
  static const u8 ord[] = {16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15};
  int last;
  do {
    last = bits(s, 1); int t = bits(s, 2); if (last < 0 || t < 0) return -1;
    if (t == 0) {
      s->bb = 0; s->bc = 0; if (s->i + 4 > s->n) return -1;
      unsigned l = g16(s->in + s->i), c = g16(s->in + s->i + 2); s->i += 4;
      if (l != (~c & 0xffff) || s->i + l > s->n || s->o + l > s->cap) return -1;
      memcpy(s->out + s->o, s->in + s->i, l); s->i += l; s->o += l; continue;
    }
    if (t == 3) return -1;
    H L, D; u8 l[320] = {0};
    if (t == 1) {
      int i = 0; for (; i < 144; i++) l[i] = 8; for (; i < 256; i++) l[i] = 9; for (; i < 280; i++) l[i] = 7; for (; i < 288; i++) l[i] = 8;
      build(&L, l, 288); for (i = 0; i < 30; i++) l[i] = 5; build(&D, l, 30);
    } else {
      int nl = bits(s, 5) + 257, nd = bits(s, 5) + 1, nc = bits(s, 4) + 4;
      if (nl > 286 || nd > 30 || nl < 257 || nd < 1 || nc < 4) return -1;
      for (int i = 0; i < nc; i++) { int b = bits(s, 3); if (b < 0) return -1; l[ord[i]] = b; }
      if (build(&L, l, 19)) return -1;
      memset(l, 0, sizeof l);
      for (int i = 0; i < nl + nd;) {
        int y = sym(s, &L); if (y < 0) return -1;
        if (y < 16) { l[i++] = y; continue; }
        int v = 0, r;
        if (y == 16) { if (!i) return -1; v = l[i-1]; r = bits(s, 2); if (r < 0) return -1; r += 3; }
        else if (y == 17) { r = bits(s, 3); if (r < 0) return -1; r += 3; } else { r = bits(s, 7); if (r < 0) return -1; r += 11; }
        if (i + r > nl + nd) return -1;
        while (r--) l[i++] = v;
      }
      if (build(&L, l, nl) || build(&D, l + nl, nd)) return -1;
    }
    for (;;) {
      int y = sym(s, &L); if (y < 0) return -1;
      if (y < 256) { if (s->o >= s->cap) return -1; s->out[s->o++] = y; continue; }
      if (y == 256) break;
      y -= 257; if (y > 28) return -1;
      int e = bits(s, le[y]); if (e < 0) return -1; size_t len = lb[y] + e;
      y = sym(s, &D); if (y < 0 || y > 29) return -1;
      e = bits(s, de[y]); if (e < 0) return -1; size_t dist = db[y] + e;
      if (dist > s->o || s->o + len > s->cap) return -1;
      while (len--) { s->out[s->o] = s->out[s->o - dist]; s->o++; }
    }
  } while (!last);
  return s->o == s->cap ? 0 : -1;
}

/* ---- read ---- */
static const u8 *Z; static size_t ZN;
static int each(const char *zip, int (*cb)(const char *name, int m, const u8 *d, uint32_t cs, uint32_t us, uint32_t c, void *x), void *x) {
  int fd = open(zip, O_RDONLY | O_CLOEXEC); if (fd < 0) die("cannot open", zip);
  struct stat st; if (fstat(fd, &st)) die("cannot read", zip);
  ZN = st.st_size; if (ZN < 22) die("not a zip file", 0);
  Z = mmap(0, ZN, PROT_READ, MAP_PRIVATE, fd, 0); if (Z == MAP_FAILED) die("cannot read", zip);
  size_t e = ZN - 22, stop = ZN > 65557 ? ZN - 65557 : 0;
  while (g32(Z + e) != 0x06054b50) { if (e == stop) die("not a zip file, or it is damaged", 0); e--; }
  unsigned n = g16(Z + e + 10); uint64_t p = g32(Z + e + 16);
  for (unsigned i = 0; i < n; i++) {
    if (p + 46 > ZN || g32(Z + p) != 0x02014b50) die("damaged zip", 0);
    const u8 *h = Z + p; unsigned l = g16(h + 28); uint64_t q = g32(h + 42);
    if (p + 46 + l > ZN || q + 30 > ZN || g32(Z + q) != 0x04034b50) die("damaged zip", 0);
    char nm[1024]; if (l >= sizeof nm) die("name too long", 0);
    memcpy(nm, h + 46, l); nm[l] = 0; if (strlen(nm) != l) die("damaged zip", 0);
    if (g16(h + 8) & 1) die("zip has a password", 0);
    uint64_t d = q + 30 + g16(Z + q + 26) + g16(Z + q + 28); uint32_t cs = g32(h + 20);
    if (d + cs > ZN) die("damaged zip", 0);
    p += 46 + l + g16(h + 30) + g16(h + 32);
    if (l && nm[l-1] == '/') continue;
    int r = cb(nm, g16(h + 10), Z + d, cs, g32(h + 24), g32(h + 16), x); if (r) return r;
  }
  return 0;
}
static u8 *get(const char *nm, int m, const u8 *d, uint32_t cs, uint32_t us, uint32_t c) {
  if (us > 256u << 20) die("file inside the zip is too big", nm);
  u8 *b = xm(us);
  if (m == 0) { if (cs != us) die("damaged zip", nm); memcpy(b, d, us); }
  else if (m == 8) { S s = {d, cs, 0, 0, 0, b, us, 0}; if (inflate_(&s)) die("damaged zip", nm); }
  else die("unsupported compression", nm);
  if (crc(0, b, us) != c) die("damaged zip", nm);
  return b;
}
static int safe(const char *s) {
  if (*s == '/' || !*s) return 0;
  for (const char *p = s; *p; p++) if ((u8)*p < 32 || *p == '\\') return 0;
  for (const char *p = s; p;) { if (!strncmp(p, "..", 2) && (p[2] == '/' || !p[2])) return 0; p = strchr(p, '/'); if (p) p++; }
  return 1;
}
static uint64_t total, maxb; static const char *want;
static int cb_un(const char *nm, int m, const u8 *d, uint32_t cs, uint32_t us, uint32_t c, void *x) {
  if (!safe(nm)) die("unsafe file name in the zip", 0);
  total += us; if (total > maxb) die("the zip unpacks to more than the allowed size", 0);
  char p[4096]; if (snprintf(p, sizeof p, "%s/%s", (char *)x, nm) >= (int)sizeof p) die("path too long", 0);
  for (char *q = p + strlen(x) + 1; (q = strchr(q, '/')); q++) { *q = 0; if (mkdir(p, 0755) && errno != EEXIST) die("cannot create folder", p); *q = '/'; }
  u8 *b = get(nm, m, d, cs, us, c);
  int fd = open(p, O_WRONLY | O_CREAT | O_TRUNC | O_NOFOLLOW, 0644); if (fd < 0) die("cannot create", p);
  FILE *f = fdopen(fd, "wb"); wr(f, b, us); if (fclose(f)) die("write failed (storage full?)", 0);
  free(b); return 0;
}
static int cb_ls(const char *nm, int m, const u8 *d, uint32_t cs, uint32_t us, uint32_t c, void *x) { (void)d; (void)cs; (void)c; (void)x; if (safe(nm)) printf("%d\t%u\t%s\n", m, us, nm); return 0; }
static int cb_cat(const char *nm, int m, const u8 *d, uint32_t cs, uint32_t us, uint32_t c, void *x) {
  if (strcmp(nm, want)) return 0;
  u8 *b = get(nm, m, d, cs, us, c); wr(stdout, b, us); free(b); *(int *)x = 1; return 1;
}
int main(int c, char **v) {
  crcinit();
  if (c == 4 && !strcmp(v[1], "pack")) return pack(v[2], v[3]);
  if (c == 5 && !strcmp(v[1], "unpack")) { maxb = strtoull(v[4], 0, 10); if (mkdir(v[3], 0755) && errno != EEXIST) die("cannot create folder", v[3]); return each(v[2], cb_un, v[3]); }
  if (c == 3 && !strcmp(v[1], "list")) return each(v[2], cb_ls, 0);
  if (c == 4 && !strcmp(v[1], "cat")) { int ok = 0; want = v[3]; each(v[2], cb_cat, &ok); return !ok; }
  fputs("usage: pmz pack DIR OUT | unpack IN DIR MAXBYTES | list IN | cat IN NAME\n", stderr); return 2;
}
