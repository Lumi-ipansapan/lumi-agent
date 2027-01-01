#!/usr/bin/env python3
"""만세력 v0.2 — 양력 생년월일시 → 사주 여덟 글자 · 대운 · 세운 · 오행 (설치 0 · 순수 파이썬)

루미에이전트(뇌 20)의 첫 손. 채점원 = 한국천문연구원 절기 시각·일진(tests/kasi_labels.json · 다른 손이 모음).
태양 자리는 VSOP87 줄임판(Meeus 32장 표) — 천문연 절 40개 대비 평균 0.24분 · 최대 0.73분(261031).
v0.1 저정밀식(평균 4.9분 · 최대 13.9분)은 sun_lon_low 로 남겨 시험에서 전·후를 잰다.
절 30분 안쪽 출생엔 「경계 근접」 딱지 — 계산 오차가 아니라 출생 시각 기록 오차 때문이다.
명인마다 다른 셈(시 기준 · 자시 · 대운수)은 선택지로 열어 둔다 — 기본값과 이유는 SKILL.md 표.

부르기   python manse.py 1990-05-15 14:30 --sex 남
         python manse.py 1990-05-15 --sex 여 --json            (시 모름 → 여섯 글자)
         python manse.py 1990-04-21 --lunar                    (음력 날짜 · 윤달이면 --leap)
         python manse.py --terms 2026                          (그해 절 12개 · 한국 표준시)
         python manse.py --iljin 2000-01-01                    (그날 일진)
"""
import argparse
import datetime as dt
import json
import math
import os
import sys

VERSION = 'manse v0.2'
STEM_H = '甲乙丙丁戊己庚辛壬癸'
STEM_K = '갑을병정무기경신임계'
BR_H = '子丑寅卯辰巳午未申酉戌亥'
BR_K = '자축인묘진사오미신유술해'
STEM_EL = '목목화화토토금금수수'
BR_EL = '수토목목토화화토금금토수'
ELS = '목화토금수'
SEOUL_LON = 126.98
NEAR_MIN = 30  # 절과 이 분 안쪽이면 경계 근접

# 절 12개 — (이름, 태양 황경, 대략 양력 월, 일, 그 절이 여는 달의 지지 번호)
JEOL = [
    ('소한', 285, 1, 6, 1), ('입춘', 315, 2, 4, 2), ('경칩', 345, 3, 6, 3),
    ('청명', 15, 4, 5, 4), ('입하', 45, 5, 6, 5), ('망종', 75, 6, 6, 6),
    ('소서', 105, 7, 7, 7), ('입추', 135, 8, 8, 8), ('백로', 165, 9, 8, 9),
    ('한로', 195, 10, 8, 10), ('입동', 225, 11, 7, 11), ('대설', 255, 12, 7, 0),
]


# ---------- 간지 ----------
def gz(i):
    i %= 60
    return {'hanja': STEM_H[i % 10] + BR_H[i % 12], 'hangul': STEM_K[i % 10] + BR_K[i % 12],
            'stem': i % 10, 'branch': i % 12, 'idx': i}


def gz_index(stem, branch):
    """천간 번호 · 지지 번호 → 60갑자 번호."""
    if (stem - branch) % 2:
        raise ValueError('천간과 지지의 음양이 안 맞는다')
    return (6 * stem - 5 * branch) % 60


# ---------- 율리우스일 ----------
J2000 = dt.datetime(2000, 1, 1, 12, 0, 0)


def jdn(y, m, d):
    a = (14 - m) // 12
    yy = y + 4800 - a
    mm = m + 12 * a - 3
    return d + (153 * mm + 2) // 5 + 365 * yy + yy // 4 - yy // 100 + yy // 400 - 32045


def jd_of(t):
    """시각(세계시 · 시간대 없는 datetime) → 율리우스일."""
    return 2451545.0 + (t - J2000).total_seconds() / 86400.0


def dt_of(jd):
    return J2000 + dt.timedelta(days=jd - 2451545.0)


def iljin(day):
    """양력 날짜 → 그날 일진(60갑자)."""
    return gz((jdn(day.year, day.month, day.day) + 49) % 60)


# ---------- 태양 자리 ----------
def delta_t(year):
    """지구시와 세계시 차(초) — Espenak·Meeus(2006) 다항식. 분 단위 셈에선 1분 안쪽 영향."""
    y = year
    if 2005 <= y < 2050:
        t = y - 2000
        return 62.92 + 0.32217 * t + 0.005589 * t * t
    if 1986 <= y < 2005:
        t = y - 2000
        return (63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3
                + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5)
    if 1961 <= y < 1986:
        t = y - 1975
        return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718
    if 1941 <= y < 1961:
        t = y - 1950
        return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547
    if 1920 <= y < 1941:
        t = y - 1920
        return 21.20 + 0.84493 * t - 0.076100 * t ** 2 + 0.0020936 * t ** 3
    if 1900 <= y < 1920:
        t = y - 1900
        return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4
    if 1860 <= y < 1900:
        t = y - 1860
        return (7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3
                - 0.0004473624 * t ** 4 + t ** 5 / 233174)
    u = (y - 1820) / 100
    return -20 + 32 * u * u


# VSOP87 지구 황경 줄임판(Meeus 32장 표) — (A, B, C) · 단위 1e-8 라디안 · τ = 율리우스 천년
VSOP_L = [
    [(175347046, 0, 0), (3341656, 4.6692568, 6283.0758500), (34894, 4.62610, 12566.15170),
     (3497, 2.7441, 5753.3849), (3418, 2.8289, 3.5231), (3136, 3.6277, 77713.7715),
     (2676, 4.4181, 7860.4194), (2343, 6.1352, 3930.2097), (1324, 0.7425, 11506.7698),
     (1273, 2.0371, 529.6910), (1199, 1.1096, 1577.3435), (990, 5.233, 5884.927),
     (902, 2.045, 26.298), (857, 3.508, 398.149), (780, 1.179, 5223.694),
     (753, 2.533, 5507.553), (505, 4.583, 18849.228), (492, 4.205, 775.523),
     (357, 2.920, 0.067), (317, 5.849, 11790.629), (284, 1.899, 796.298),
     (271, 0.315, 10977.079), (243, 0.345, 5486.778), (206, 4.806, 2544.314),
     (205, 1.869, 5573.143), (202, 2.458, 6069.777), (156, 0.833, 213.299),
     (132, 3.411, 2942.463), (126, 1.083, 20.775), (115, 0.645, 0.980),
     (103, 0.636, 4694.003), (102, 0.976, 15720.839), (102, 4.267, 7.114),
     (99, 6.21, 2146.17), (98, 0.68, 155.42), (86, 5.98, 161000.69),
     (85, 1.30, 6275.96), (85, 3.67, 71430.70), (80, 1.81, 17260.15),
     (79, 3.04, 12036.46), (75, 1.76, 5088.63), (74, 3.50, 3154.69),
     (74, 4.68, 801.82), (70, 0.83, 9437.76), (62, 3.98, 8827.39),
     (61, 1.82, 7084.90), (57, 2.78, 6286.60), (56, 4.39, 14143.50),
     (56, 3.47, 6279.55), (52, 0.19, 12139.55), (52, 1.33, 1748.02),
     (51, 0.28, 5856.48), (49, 0.49, 1194.45), (41, 5.37, 8429.24),
     (41, 2.40, 19651.05), (39, 6.17, 10447.39), (37, 6.04, 10213.29),
     (37, 2.57, 1059.38), (36, 1.71, 2352.87), (36, 1.78, 6812.77),
     (33, 0.59, 17789.85), (30, 0.44, 83996.85), (30, 2.74, 1349.87),
     (25, 3.16, 4690.48)],
    [(628331966747, 0, 0), (206059, 2.678235, 6283.075850), (4303, 2.6351, 12566.1517),
     (425, 1.590, 3.523), (119, 5.796, 26.298), (109, 2.966, 1577.344),
     (93, 2.59, 18849.23), (72, 1.14, 529.69), (68, 1.87, 398.15),
     (67, 4.41, 5507.55), (59, 2.89, 5223.69), (56, 2.17, 155.42),
     (45, 0.40, 796.30), (36, 0.47, 775.52), (29, 2.65, 7.11),
     (21, 5.34, 0.98), (19, 1.85, 5486.78), (19, 4.97, 213.30),
     (17, 2.99, 6275.96), (16, 0.03, 2544.31), (16, 1.43, 2146.17),
     (15, 1.21, 10977.08), (12, 2.83, 1748.02), (12, 3.26, 5088.63),
     (12, 5.27, 1194.45), (12, 2.08, 4694.00), (11, 0.77, 553.57),
     (10, 1.30, 6286.60), (10, 4.24, 1349.87), (9, 2.70, 242.73),
     (9, 5.64, 951.72), (8, 5.30, 2352.87), (6, 2.65, 9437.76),
     (6, 4.67, 4690.48)],
    [(52919, 0, 0), (8720, 1.0721, 6283.0758), (309, 0.867, 12566.152),
     (27, 0.05, 3.52), (16, 5.19, 26.30), (16, 3.68, 155.42),
     (10, 0.76, 18849.23), (9, 2.06, 77713.77), (7, 0.83, 775.52),
     (5, 4.66, 1577.34), (4, 1.03, 7.11), (4, 3.44, 5573.14),
     (3, 5.14, 796.30), (3, 6.05, 5507.55), (3, 1.19, 242.73),
     (3, 6.12, 529.69), (3, 0.31, 398.15), (3, 2.28, 553.57),
     (2, 4.38, 5223.69), (2, 3.75, 0.98)],
    [(289, 5.844, 6283.076), (35, 0, 0), (17, 5.49, 12566.15),
     (3, 5.20, 155.42), (1, 4.72, 3.52), (1, 5.30, 18849.23),
     (1, 5.97, 242.73)],
    [(114, 3.142, 0), (8, 4.13, 6283.08), (1, 3.84, 12566.15)],
    [(1, 3.14, 0)],
]


def sun_lon(jd_ut):
    """겉보기 태양 황경(도) — VSOP87 줄임판(Meeus 32장 표) + FK5 보정 + 장동 + 광행차."""
    year = 2000 + (jd_ut - 2451545.0) / 365.25
    jde = jd_ut + delta_t(year) / 86400.0
    tau = (jde - 2451545.0) / 365250.0
    L = 0.0
    for i, series in enumerate(VSOP_L):
        L += sum(A * math.cos(B + C * tau) for A, B, C in series) * tau ** i
    T = tau * 10.0
    lon = math.degrees(L / 1e8) + 180.0  # VSOP87D = 그날의 평균 춘분점 기준이라 세차 보정이 필요 없다
    lon += -0.09033 / 3600.0  # FK5 보정(황위 0 근사) — 1.397°T 는 이 보정을 셈하는 중간값일 뿐, 본값에서 빼지 않는다
    om = math.radians(125.04452 - 1934.136261 * T)
    ls = math.radians(280.4665 + 36000.7698 * T)
    lm = math.radians(218.3165 + 481267.8813 * T)
    dpsi = -17.20 * math.sin(om) - 1.32 * math.sin(2 * ls) - 0.23 * math.sin(2 * lm) + 0.21 * math.sin(2 * om)
    return (lon + (dpsi - 20.4898) / 3600.0) % 360.0


def sun_lon_low(jd_ut):
    """옛 식(v0.1 첫 판) — Meeus 25장 저정밀식. 시험에서 전·후 비교용으로만 남긴다."""
    year = 2000 + (jd_ut - 2451545.0) / 365.25
    jde = jd_ut + delta_t(year) / 86400.0
    T = (jde - 2451545.0) / 36525.0
    L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T
    M = math.radians(357.52911 + 35999.05029 * T - 0.0001537 * T * T)
    C = ((1.914602 - 0.004817 * T - 0.000014 * T * T) * math.sin(M)
         + (0.019993 - 0.000101 * T) * math.sin(2 * M) + 0.000289 * math.sin(3 * M))
    om = math.radians(125.04 - 1934.136 * T)
    return (L0 + C - 0.00569 - 0.00478 * math.sin(om)) % 360.0


def solve_lon(target, jd_guess):
    jd = jd_guess
    for _ in range(60):
        diff = (target - sun_lon(jd) + 540.0) % 360.0 - 180.0
        jd += diff / 0.9856473
        if abs(diff) < 1e-8:
            break
    return jd


_JEOL_CACHE = {}


def jeol_of_year(y):
    """그 양력 해의 절 12개 — [{name, deg, jd(세계시), branch}].
    해마다 한 번만 풀고 저장해 다시 쓴다(261031 · 판9 사주 20만 번에 15분 → 절기 계산이 대부분이었다). 돌려주는 건 새 dict 라 고쳐도 저장본은 안 바뀐다."""
    if y not in _JEOL_CACHE:
        _JEOL_CACHE[y] = tuple((name, deg, br, solve_lon(deg, jd_of(dt.datetime(y, m, d)))) for name, deg, m, d, br in JEOL)
    return [{'name': n, 'deg': g, 'branch': b, 'jd': j} for n, g, b, j in _JEOL_CACHE[y]]


def fmt_kst(jd, hours=9.0):
    return (dt_of(jd) + dt.timedelta(hours=hours) + dt.timedelta(seconds=30)).strftime('%Y-%m-%d %H:%M')


# ---------- 한국 시계 ----------
def _first_wd_on_or_after(y, m, d, wd):
    t = dt.date(y, m, d)
    return t + dt.timedelta(days=(wd - t.weekday()) % 7)


def dst_windows(y):
    """그해 서머타임 구간(현지 벽시계) — tz 데이터베이스 Asia/Seoul 규칙의 기억판 · 밖의 표로 검증 전."""
    D = dt.datetime
    SAT, SUN = 5, 6

    def end24(day):
        return D(day.year, day.month, day.day) + dt.timedelta(days=1)

    if y == 1948:
        return [(D(1948, 6, 1), end24(dt.date(1948, 9, 12)))]
    if y in (1949, 1950, 1951):
        start = {1949: D(1949, 4, 3), 1950: D(1950, 4, 1), 1951: D(1951, 5, 6)}[y]
        return [(start, end24(_first_wd_on_or_after(y, 9, 7, SAT)))]
    if y == 1955:
        return [(D(1955, 5, 5), end24(dt.date(1955, 9, 8)))]
    if y == 1956:
        return [(D(1956, 5, 5), end24(dt.date(1956, 9, 29)))]
    if 1957 <= y <= 1960:
        s = _first_wd_on_or_after(y, 5, 1, SUN)
        return [(D(s.year, s.month, s.day), end24(_first_wd_on_or_after(y, 9, 17, SAT)))]
    if y in (1987, 1988):
        s = _first_wd_on_or_after(y, 5, 8, SUN)
        e = _first_wd_on_or_after(y, 10, 8, SUN)
        return [(D(s.year, s.month, s.day, 2), D(e.year, e.month, e.day, 3))]
    return []


def korea_offset(local):
    """현지 벽시계 → (표준 시차 시간, 서머타임 시간, 시대 메모)."""
    if local < dt.datetime(1908, 4, 1):
        std, era = 8 + 27 / 60 + 52 / 3600, '지방평시(1908년 전)'
    elif local < dt.datetime(1912, 1, 1):
        std, era = 8.5, '표준 8시 30분(1908~1911)'
    elif local < dt.datetime(1954, 3, 21):
        std, era = 9.0, '표준 9시(1912~1954)'
    elif local < dt.datetime(1961, 8, 10):
        std, era = 8.5, '표준 8시 30분(1954~1961)'
    else:
        std, era = 9.0, '표준 9시(1961~)'
    dst = 0.0
    for a, b in dst_windows(local.year):
        if a <= local < b:
            dst, era = 1.0, era + ' · 서머타임'
    return std, dst, era


# ---------- 사주 ----------
def saju(date, time=None, sex=None, basis='지방평시', lon=SEOUL_LON, ja='자시시작', years=None):
    """date 'YYYY-MM-DD' · time 'HH:MM' 또는 None(시 모름) · sex '남'|'여'|None."""
    if basis not in ('지방평시', '표준', '시계'):
        raise ValueError('basis 는 지방평시·표준·시계 중 하나')
    if ja not in ('자시시작', '자정'):
        raise ValueError('ja 는 자시시작·자정 중 하나')
    y, m, d = map(int, date.split('-'))
    known = time is not None
    hh, mi = map(int, time.split(':')) if known else (12, 0)
    local = dt.datetime(y, m, d, hh, mi)
    std, dst, era = korea_offset(local)
    ut = local - dt.timedelta(hours=std + dst)
    jd = jd_of(ut)
    flags = []
    if not known:
        flags.append('시 모름 — 여섯 글자 · 시주에 기대는 규칙은 끈다')
    if dst:
        flags.append('서머타임 기간 — 한 시간 빼고 셈(서머타임 표는 밖의 표로 검증 전)')
    if y < 1908:
        flags.append('1908년 전 — 지방평시로 셈')

    terms = sorted(jeol_of_year(y - 1) + jeol_of_year(y) + jeol_of_year(y + 1), key=lambda t: t['jd'])
    prev_t = max((t for t in terms if t['jd'] <= jd), key=lambda t: t['jd'])
    next_t = min((t for t in terms if t['jd'] > jd), key=lambda t: t['jd'])

    # 해 기둥 — 입춘으로 가른다
    lichun = next(t for t in terms if t['name'] == '입춘' and dt_of(t['jd']).year == y)
    ys = y if jd >= lichun['jd'] else y - 1
    yidx = (ys - 4) % 60
    ystem = yidx % 10

    # 달 기둥 — 직전 절이 연 달
    mb = prev_t['branch']
    mstem = (ystem * 2 + 2 + (mb - 2) % 12) % 10
    midx = gz_index(mstem, mb)

    # 경계 근접
    if known:
        near = min(jd - prev_t['jd'], next_t['jd'] - jd) * 1440
        if near < NEAR_MIN:
            flags.append('절과 %d분 안쪽 — 출생 시각 기록이 조금만 틀려도 달 기둥이 바뀐다(계산 오차는 1분 안쪽)' % round(near))
    else:
        for t in (prev_t, next_t):
            tday = (dt_of(t['jd']) + dt.timedelta(hours=std)).date()
            if tday == local.date():
                flags.append('%s 당일 · 시 모름 — 달 기둥%s 불확실' % (t['name'], '·해 기둥' if t['name'] == '입춘' else ''))

    # 날·시 기둥 — 시 기준
    if basis == '시계':
        b = local
    elif basis == '표준':
        b = local - dt.timedelta(hours=dst)
    else:
        b = ut + dt.timedelta(hours=lon / 15.0)
    bh = b.hour + b.minute / 60 + b.second / 3600
    day_date = b.date() if known else local.date()
    late_ja = known and bh >= 23
    if late_ja and ja == '자시시작':
        day_date = day_date + dt.timedelta(days=1)
    dg = iljin(day_date)
    hour = None
    if known:
        hb = int((bh + 1) // 2) % 12
        stem_src = iljin(day_date + dt.timedelta(days=1))['stem'] if (late_ja and ja == '자정') else dg['stem']
        hour = gz(gz_index((stem_src * 2 + hb) % 10, hb))

    year_g, month_g = gz(yidx), gz(midx)
    pillars = {'시': hour, '일': dg, '월': month_g, '년': year_g}

    # 오행(천간 + 지지 본기)
    cnt = {e: 0 for e in ELS}
    for g in (year_g, month_g, dg, hour):
        if g:
            cnt[STEM_EL[g['stem']]] += 1
            cnt[BR_EL[g['branch']]] += 1

    # 대운
    dw = None
    if sex in ('남', '여'):
        yang = ystem % 2 == 0
        forward = (yang and sex == '남') or ((not yang) and sex == '여')
        days = (next_t['jd'] - jd) if forward else (jd - prev_t['jd'])
        exact = days / 3.0
        yrs = int(exact)
        mos = int((exact - yrs) * 12 + 0.5)
        if mos == 12:
            yrs, mos = yrs + 1, 0
        su = max(1, int(exact + 0.5))
        lst = []
        for k in range(1, 11):
            g = gz(midx + k if forward else midx - k)
            start = jd + (exact + 10 * (k - 1)) * 365.2422
            lst.append({'k': k, 'hanja': g['hanja'], 'hangul': g['hangul'],
                        'age': su + 10 * (k - 1), 'start': fmt_kst(start, std)[:7]})
        dw = {'dir': '순행' if forward else '역행', 'su': su, 'exact': '%d년 %d개월' % (yrs, mos), 'list': lst}

    # 세운
    sw = []
    if years:
        a, b2 = years
        for yy in range(a, b2 + 1):
            g = gz((yy - 4) % 60)
            sw.append({'year': yy, 'hanja': g['hanja'], 'hangul': g['hangul']})

    order = [p for p in (year_g, month_g, dg, hour) if p]
    return {
        'version': VERSION,
        'basis': basis, 'lon': lon, 'ja': ja,
        'input': {'date': date, 'time': time, 'sex': sex, 'era': era},
        'basis_time': b.strftime('%Y-%m-%d %H:%M') if known else None,
        'pillars': {k: (v['hanja'] if v else None) for k, v in pillars.items()},
        'pillars_hangul': {k: (v['hangul'] if v else None) for k, v in pillars.items()},
        'eight': ' '.join(p['hanja'] for p in order),
        'count': len(order) * 2,
        'terms': {'prev': {'name': prev_t['name'], 'kst': fmt_kst(prev_t['jd'], std)},
                  'next': {'name': next_t['name'], 'kst': fmt_kst(next_t['jd'], std)}},
        'oheng': cnt, 'oheng_missing': [e for e in ELS if cnt[e] == 0],
        'daewoon': dw, 'sewoon': sw, 'flags': flags,
    }


def render(r):
    out = []
    out.append('%s · 시 기준 %s(경도 %.2f) · %s · 태양식 VSOP87 줄임판' % (r['version'], r['basis'], r['lon'], r['ja']))
    i = r['input']
    out.append('입력   양력 %s %s · %s%s' % (i['date'], i['time'] or '(시 모름)', i['era'],
                                          (' → 셈 시각 ' + r['basis_time']) if r['basis_time'] else ''))
    cols = ['시', '일', '월', '년']
    out.append('        ' + '     '.join(cols))
    out.append('간지    ' + '   '.join((r['pillars'][c] or '··') for c in cols))
    out.append('한글    ' + '   '.join((r['pillars_hangul'][c] or '··') for c in cols))
    out.append('글자 %d  %s' % (r['count'], r['eight']))
    t = r['terms']
    out.append('절      앞 %s %s · 뒤 %s %s (한국 시)' % (t['prev']['name'], t['prev']['kst'], t['next']['name'], t['next']['kst']))
    oh = r['oheng']
    out.append('오행    ' + ' '.join('%s%d' % (e, oh[e]) for e in ELS)
               + (' · 없는 것 ' + '·'.join(r['oheng_missing']) if r['oheng_missing'] else ''))
    dw = r['daewoon']
    if dw:
        out.append('대운    %s · 대운수 %d (정밀 %s)' % (dw['dir'], dw['su'], dw['exact']))
        out.append('        ' + ' · '.join('%d %s(%s~)' % (x['age'], x['hanja'], x['start']) for x in dw['list'][:8]))
    if r['sewoon']:
        out.append('세운    ' + ' · '.join('%d %s' % (x['year'], x['hanja']) for x in r['sewoon']))
    out.append('딱지    ' + (' / '.join(r['flags']) if r['flags'] else '없음'))
    return '\n'.join(out)


def main(argv=None):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    p = argparse.ArgumentParser(description='만세력 — 양력 생년월일시 → 여덟 글자 · 대운 · 세운')
    p.add_argument('date', nargs='?', help='YYYY-MM-DD (양력)')
    p.add_argument('time', nargs='?', help='HH:MM (한국 벽시계 · 모르면 비운다)')
    p.add_argument('--sex', choices=['남', '여'])
    p.add_argument('--basis', default='지방평시', choices=['지방평시', '표준', '시계'])
    p.add_argument('--lon', type=float, default=SEOUL_LON)
    p.add_argument('--ja', default='자시시작', choices=['자시시작', '자정'])
    p.add_argument('--years', help='세운 범위 예 2024-2033')
    p.add_argument('--terms', type=int, help='그해 절 12개 시각(한국 표준시 +9)')
    p.add_argument('--iljin', help='그날 일진 YYYY-MM-DD')
    p.add_argument('--json', action='store_true')
    p.add_argument('--lunar', action='store_true', help='날짜가 음력이다')
    p.add_argument('--leap', action='store_true', help='음력 윤달')
    a = p.parse_args(argv)
    if a.terms:
        rows = [{'name': t['name'], 'kst': fmt_kst(t['jd'])} for t in jeol_of_year(a.terms)]
        print(json.dumps(rows, ensure_ascii=False) if a.json else
              '\n'.join('%s %s' % (x['name'], x['kst']) for x in rows))
        return 0
    if a.iljin:
        g = iljin(dt.date(*map(int, a.iljin.split('-'))))
        print(json.dumps(g, ensure_ascii=False) if a.json else '%s %s(%s)' % (a.iljin, g['hangul'], g['hanja']))
        return 0
    if not a.date:
        p.error('날짜가 없다')
    if a.lunar:
        # 설치 없이 돌게 저장소 안 사본을 쓴다(tools/vendor · korean_lunar_calendar 0.4.0 · MIT).
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vendor'))
        from korean_lunar_calendar import KoreanLunarCalendar
        c = KoreanLunarCalendar()
        y, m, d = map(int, a.date.split('-'))
        if not c.setLunarDate(y, m, d, a.leap):
            p.error('없는 음력 날짜다: %s%s' % (a.date, ' (윤달)' if a.leap else ''))
        # --json이면 표준 출력에는 JSON만 남긴다.
        print('음력 %s%s → 양력 %s' % (a.date, ' 윤달' if a.leap else '', c.SolarIsoFormat()),
              file=sys.stderr if a.json else sys.stdout)
        a.date = c.SolarIsoFormat()
    yrs = tuple(map(int, a.years.split('-'))) if a.years else None
    r = saju(a.date, a.time, a.sex, a.basis, a.lon, a.ja, yrs)
    print(json.dumps(r, ensure_ascii=False, indent=1) if a.json else render(r))
    return 0


if __name__ == '__main__':
    sys.exit(main())
