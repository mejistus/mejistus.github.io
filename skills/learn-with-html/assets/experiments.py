"""数值实验模板：由度量计算 Christoffel 符号、曲率、测地线与和乐（只依赖 numpy）。

每个函数对应正文一节的定义：用差分把 Christoffel 符号、曲率、
测地线与平行移动算成数字，并与解析结果对照。
"""

import numpy as np

# ----------------------------------------------------------------------
# 1. 由度量数值计算 Christoffel 符号与曲率
# ----------------------------------------------------------------------

def christoffel(g, x, h=1e-6):
    """g(x) -> 度量矩阵。返回 Gamma[k,i,j] = Gamma^k_ij。"""
    n = len(x)
    dg = np.zeros((n, n, n))          # dg[i,j,k] = d g_ij / d x^k
    for k in range(n):
        e = np.zeros(n); e[k] = h
        dg[:, :, k] = (g(x + e) - g(x - e)) / (2 * h)
    ginv = np.linalg.inv(g(x))
    G = np.zeros((n, n, n))
    for k in range(n):
        for i in range(n):
            for j in range(n):
                s = 0.0
                for l in range(n):
                    s += ginv[k, l] * (dg[j, l, i] + dg[i, l, j] - dg[i, j, l])
                G[k, i, j] = 0.5 * s
    return G


def riemann(g, x, h=1e-5):
    """返回 R[l,i,j,k] = R^l_{ijk}。"""
    n = len(x)
    G = christoffel(g, x)
    dG = np.zeros((n, n, n, n))       # dG[l,i,j,k] = d Gamma^l_ij / d x^k
    for k in range(n):
        e = np.zeros(n); e[k] = h
        dG[:, :, :, k] = (christoffel(g, x + e) - christoffel(g, x - e)) / (2 * h)
    R = np.zeros((n, n, n, n))
    for l in range(n):
        for i in range(n):
            for j in range(n):
                for k in range(n):
                    s = dG[l, j, k, i] - dG[l, i, k, j]
                    for m in range(n):
                        s += G[l, i, m] * G[m, j, k] - G[l, j, m] * G[m, i, k]
                    R[l, i, j, k] = s
    return R


def sectional(g, x, i, j):
    R = riemann(g, x)
    G = g(x)
    # K(e_i, e_j) = <R(e_i,e_j)e_j, e_i> / (g_ii g_jj - g_ij^2)
    Rijji = sum(G[i, m] * R[m, i, j, j] for m in range(len(x)))
    den = G[i, i] * G[j, j] - G[i, j] ** 2
    return Rijji / den


# ----------------------------------------------------------------------
# 2. 球面：度量、Christoffel、曲率
# ----------------------------------------------------------------------

def sphere_metric(x):
    th = x[0]
    return np.array([[1.0, 0.0], [0.0, np.sin(th) ** 2]])


def check_sphere():
    th, ph = 0.7, 0.4
    x = np.array([th, ph])
    G = christoffel(sphere_metric, x)
    print("球面 (theta, phi) = (0.7, 0.4)")
    print("  Gamma^theta_phiphi =", round(G[0, 1, 1], 6),
          " 解析 -sin*cos =", round(-np.sin(th) * np.cos(th), 6))
    print("  Gamma^phi_thetaphi =", round(G[1, 0, 1], 6),
          " 解析  cot(theta) =", round(1 / np.tan(th), 6))
    print("  截面曲率 K =", round(sectional(sphere_metric, x, 0, 1), 6))


# ----------------------------------------------------------------------
# 3. 环面：曲率变号，且积分等于 0（Gauss–Bonnet）
# ----------------------------------------------------------------------

R0, r0 = 3.0, 1.0


def torus_metric(x):
    v = x[1]
    return np.array([[(R0 + r0 * np.cos(v)) ** 2, 0.0],
                     [0.0, r0 ** 2]])


def check_torus():
    print("环面 R=3, r=1")
    total = 0.0
    for v in np.linspace(0, 2 * np.pi, 721)[:-1]:
        x = np.array([0.3, v])
        K = sectional(torus_metric, x, 0, 1)
        area = np.sqrt(np.linalg.det(torus_metric(x)))
        total += K * area * (2 * np.pi / 720)
        if v in (0.0, np.pi):
            print(f"  v={v:.3f}: K={K: .6f}")
    print("  ∫K dA ≈", round(total, 6), "（Gauss–Bonnet 要求 0）")


# ----------------------------------------------------------------------
# 4. 测地线：RK4 积分球面测地线，验证它是大圆
# ----------------------------------------------------------------------

def geodesic_rhs(y, G):
    """y = [theta, phi, dtheta, dphi]；返回导数。"""
    th, ph, vth, vph = y
    acc_th = -(G[0, 0, 0] * vth * vth + 2 * G[0, 0, 1] * vth * vph
               + G[0, 1, 1] * vph * vph)
    acc_ph = -(G[1, 0, 0] * vth * vth + 2 * G[1, 0, 1] * vth * vph
               + G[1, 1, 1] * vph * vph)
    return np.array([vth, vph, acc_th, acc_ph])


def integrate_geodesic(y0, G_at, dt=1e-3, steps=4000):
    y = np.array(y0, dtype=float)
    path = [y[:2].copy()]
    for _ in range(steps):
        k1 = geodesic_rhs(y, G_at(y[:2]))
        k2 = geodesic_rhs(y + dt / 2 * k1, G_at(y[:2] + dt / 2 * k1[:2]))
        k3 = geodesic_rhs(y + dt / 2 * k2, G_at(y[:2] + dt / 2 * k2[:2]))
        k4 = geodesic_rhs(y + dt * k3, G_at(y[:2] + dt * k3[:2]))
        y = y + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        path.append(y[:2].copy())
    return np.array(path)


def to_cartesian(x):
    th, ph = x[..., 0], x[..., 1]
    return np.stack([np.sin(th) * np.cos(ph),
                     np.sin(th) * np.sin(ph),
                     np.cos(th)], axis=-1)


def check_geodesic():
    th0, ph0 = 0.9, 0.3
    p = to_cartesian(np.array([th0, ph0]))
    # 取与 p 正交的单位切向量，再转成 (dtheta, dphi)
    e_ph = np.array([-np.sin(ph0), np.cos(ph0), 0.0])
    e_th = np.array([np.cos(th0) * np.cos(ph0),
                     np.cos(th0) * np.sin(ph0), -np.sin(th0)])
    direction = 0.6 * e_th + 0.8 * e_ph
    speed = np.array([direction @ e_th, direction @ e_ph / np.sin(th0)])
    path = integrate_geodesic([th0, ph0, speed[0], speed[1]],
                              lambda x: christoffel(sphere_metric, x))
    X = to_cartesian(path)
    n = np.cross(p, direction)
    n = n / np.linalg.norm(n)
    dev = np.abs(X @ n).max()
    print("球面测地线：起点 (0.9, 0.3)，初速 (0.6, 0.8) 于切基")
    print("  与所在大圆平面的最大偏离 =", f"{dev:.2e}", "（应为 0）")



# ----------------------------------------------------------------------
# 5. 平行移动与和乐：沿球面纬线转一圈，转角 = 球冠面积
# ----------------------------------------------------------------------

def parallel_transport_loop(theta0, n_steps=2000):
    """沿纬度 theta=theta0 绕一圈平行移动向量，返回转角（弧度）。"""
    def G_at(th):
        return christoffel(sphere_metric, np.array([th, 0.0]))

    v = np.array([0.0, 1.0])            # 初始向量：取 phi 方向（单位化后）
    v = v / np.sqrt(sphere_metric(np.array([theta0, 0.0]))[1, 1])
    dph = 2 * np.pi / n_steps
    for _ in range(n_steps):
        # dV/dphi = -Gamma^k_{ij} V^i (dx^j/dphi), dx^j/dphi = (0,1)
        G = G_at(theta0)
        dv0 = -(G[0, 0, 1] * v[0] + G[0, 1, 1] * v[1])
        dv1 = -(G[1, 0, 1] * v[0] + G[1, 1, 1] * v[1])
        v = v + dph * np.array([dv0, dv1])
    # 把初始向量转成笛卡尔坐标，再与末态比较
    return v


def check_holonomy():
    th0 = np.pi / 3
    v = parallel_transport_loop(th0)
    # 初始时 v 在 phi 方向；绕一圈后在切平面内的角度（相对 phi 方向）
    angle = np.arctan2(v[0] * 1.0, v[1] * np.sin(th0))
    area = 2 * np.pi * (1 - np.cos(th0))
    print("球面纬线 holonomy：theta0 = pi/3")
    print("  数值转角 =", round(abs(angle), 6), " rad")
    print("  球冠面积 = 2pi(1-cos theta0) =", round(area, 6))


# ----------------------------------------------------------------------
# 6. 双曲平面：g = (dx^2 + dy^2)/y^2，曲率恒为 -1
# ----------------------------------------------------------------------

def hyperbolic_metric(x):
    y = x[1]
    return np.array([[1.0 / y ** 2, 0.0], [0.0, 1.0 / y ** 2]])


def check_hyperbolic():
    print("双曲上半平面 g = (dx^2+dy^2)/y^2")
    for x in ([0.2, 1.0], [-0.5, 2.3], [1.1, 0.4]):
        K = sectional(hyperbolic_metric, np.array(x), 0, 1)
        print(f"  点 {tuple(x)}：K = {K: .6f}")


if __name__ == "__main__":
    check_sphere()
    check_torus()
    check_geodesic()
    check_holonomy()
    check_hyperbolic()
