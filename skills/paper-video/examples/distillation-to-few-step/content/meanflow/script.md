# D-05 不用老师的一步生成：150 秒分镜与字幕稿

**Paper:** Mean Flows for One-step Generative Modeling  
**Authors:** Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He  
**Venue:** NeurIPS 2025 oral（OpenReview venue record；arXiv comments 仍写 “Tech report”）  
**arXiv:** 2505.13447  
**Code:** 论文和 OpenReview 都没有链接官方实现；第三方仓库不是作者官方代码。  
**Format:** 1920×1080 / 30 fps / 4500 frames / 150.000 s  
**Visual system:** Ink & Paper；共享双岛玩具宇宙；示意图全部标注 `schematic`。  
**Note:** 本集没有配音轨；下列“口播”是字幕/旁白草稿，屏幕上的文字以“屏幕字”为准。

**术语与记号（冷读者先读这一段）**

- **NFE**：network forward evaluations，网络前向评估次数；1 NFE 表示生成时只调用一次网络。
- **FID / FID-50K**：Fréchet Inception Distance，用 50K 张样本估计的分布距离，越低越好。
- **CFG**：classifier-free guidance，把条件预测与无条件预测做线性外推，增强条件生成。
- **JVP**：Jacobian-vector product，一次前向模式微分，得到“雅可比矩阵乘一个向量”的结果。
- **Flow Matching**：学瞬时速度场 `v(z,t)` 的生成模型；采样时沿场做数值积分。
- **一致性模型 / 流映射**：直接学“从当前噪声状态到目标端点”的映射，让一次或几步完成生成；通常需要额外的网络约束和训练课程。
- **DMD family**：Distribution Matching Distillation，用教师分布训练少步学生的一类方法；本系列 D-01–D-04。
- **teacher / fake critic**：教师是冻结的多步模型；fake critic 是 DMD 里在线估计学生分布的模型。MeanFlow 两者都不用。
- **DiT / B/4 / XL/2 / XL/2+**：DiT 是 transformer 扩散主干；B/4 是消融用的小 backbone；XL/2、XL/2+ 是不同规模的模型配置。
- **SiT**：基于 DiT 的 Flow Matching 主干；证据表里的 `SiT-XL/2` 是多步 flow 参考模型。
- **250×2 NFE**：250 个采样步，每步分别跑条件和无条件两次评估；这是论文参考表的常见多步设置，不是 MeanFlow 的推理成本。
- **记号**：`x` 是真实图像，`ε` 是高斯噪声，`t` 是当前（更噪）时间，`r` 是目标（更干净）时间；论文约定 `t=1` 为噪声、`t=0` 为数据。`z_t` 是当前状态，`v` 是瞬时速度，`u` 是区间平均速度。
- **EDM preconditioner**：EDM 扩散训练里常用的输入/输出缩放预处理；MeanFlow 的 CIFAR-10 模型没有用它。

---

## 0. 本集一句话

MeanFlow 不学“此刻的切线”，学“一段时间里的平均速度”；它用一条精确恒等式和一次 JVP 训练，不需要教师、蒸馏或课程，推理时一次网络评估就能走完弯曲路径。

**本集问题：** 没有教师、没有蒸馏，能不能一步生成？  
**留给下一集：** 从零训练太贵，网络又必须从一开始接两个时间；能不能复用已有的强流模型？

---

## 1. 共享玩具与视觉规则

- 同一张暖纸，两个绿色岛：`A = (-2, 0)`，`B = (+2, 0)`，`sigma = 0.35`，示意参数。
- 灰色先验云在原点，`sigma = 1.1`；探针 `P` 每集都从同一个起点出发。
- 弯曲的 “Y” 形边际路径从 `P` 分叉到 A、B；路径故意不是直线。
- 蓝色 = 瞬时速度 `v` / 理想场 / 公式；橙色 = 平均速度 `u` / 弦 / 学生；绿色 = 目标岛；红色 = 失败、修正、警告；芥末黄 = 一个高亮项。
- 底部清洁度带：左 `noise`，右 `data`；论文的 `t` 方向用 mono 小字标注为 `t = 1 → 0`。
- 所有 toy 图注：`SCHEMATIC / TOY PARAMETERS OURS`。不把这些参数说成论文实验。

---

## 2. 九拍时间表

| # | Chapter | Start | Frames | Purpose |
|---|---|---:|---:|---|
| 01 | Cold open | 0.000 | 0–303 | 教师/评论家被擦掉；弯路；切线一大步失败；弦出现 |
| 02 | Title | 10.124 | 304–689 | 命名 MeanFlow；一句论点；本集问题 |
| 03 | Toy | 23.000 | 690–1289 | 切线 vs 弦；一步落到 A；同一 P、不同 r 的弦扇 |
| 04 | Re-motivate | 43.000 | 1290–1799 | Flow Matching 为什么必须积分；粗步长误差；一致性/课程的复杂链条 |
| 05 | Method I | 60.000 | 1800–2609 | 平均速度定义；恒等式；JVP 全导数；stop-gradient 损失 |
| 06 | Method II | 87.000 | 2610–3160 | 单网络训练流程；`(z,r,t)`；`r=t`；CFG；JVP 成本；没有什么 |
| 07 | Evidence | 105.349 | 3161–3839 | 3.43 @ 1 NFE；2.20 @ 2 NFE；参考 2.06 @ 250×2；负结果；caveats |
| 08 | Synthesis | 128.000 | 3840–4355 | teacher-free branch；从零训练 vs 复用；D-06 预闪 |
| 09 | Citation | 145.200 | 4356–4499 | 精确标题、作者、venue、arXiv、无官方代码、示意图声明 |

Sequence 边界：`0 / 304 / 690 / 1290 / 1800 / 2610 / 3161 / 3840 / 4356 / 4500`。  
`3161` 是 `105.349×30` 向上取整，保证画面和 HUD 的章节号同一帧切换。

---

## 3. 逐拍脚本

### 01 冷开场（0–10.124 s，frames 0–303）

**画面**

1. 0–2 s：同一张纸的全景。两个绿色岛、灰色先验、探针 `P`。右上角没有论文名。
2. 1–2 s：两张小卡 `TEACHER`、`FAKE CRITIC` 出现，随后被红线划掉、盖 `REMOVED`。它们之后不再作为 MeanFlow 的输入出现。
3. 1–4 s：弯曲路径 `P → A` 一笔笔画出来；`P → B` 的路径以很淡的虚线提示“Y”形分叉。
4. 3.5–5.5 s：沿路径出现一排蓝色小切线。
5. 5–7 s：从 `P` 沿第一个切线走一大步，红色虚线落在半路，红叉。屏幕字：`one tangent step → miss`。
6. 6.5–8.5 s：一条橙色长弦从 `P` 直接连到 A；探针沿弦移动，落在 A 上，绿色落点环。
7. 7.3–10 s：问题出现：`一步，怎么走完这条弯路？`

**屏幕字**

- `把老师拿掉，只剩一条弯路。`
- `同一张纸，同一个探针 P。弯曲的边际路径通向两个岛；沿第一个切线走一大步，会落在半路。`
- `TEACHER / 多步教师 · 分数目标`（被划掉）
- `FAKE CRITIC / 在线评论家 · 分布匹配`（被划掉）
- `NO TEACHER · NO DISTILLATION · NO CURRICULUM`
- `一步，怎么走完这条弯路？`

**口播草稿**

“把教师和评论家拿掉，只剩数据和噪声。路是弯的；沿第一个切线走一大步，会偏。但起点和终点之间，有一条弦。”

**注意**

- 不出现论文标题、摘要、作者。
- 教师/评论家只作为“被移除的旧依赖”出现，不暗示 MeanFlow 还需要它们。

---

### 02 标题（10.124–23 s，frames 304–689）

**画面**

- 大标题 `不用老师的 / 一步生成` 从纸面压印出现。
- 下方 `MeanFlow`（Instrument Serif italic）+ 英文全名。
- 右侧一个 480×480 的弦/切线示意：蓝色弧线、橙色弦、蓝色切线；角标 `u ≠ v`。
- 三枚 chip：`NO TEACHER`、`NO DISTILLATION`、`NO CURRICULUM`。
- 问题：`平均速度的监督信号，从哪里来？`
- 左下 `D-05 · 2′30″ · NEURIPS 2025 ORAL`。

**屏幕字**

- `不用老师的一步生成`
- `MeanFlow`
- `不学瞬时速度，学一段时间里的平均速度。一次网络评估，走完弯曲路径。`
- `平均速度的监督信号，从哪里来？`

**口播草稿**

“MeanFlow 把学习对象换掉了：不学此刻的切线，学一段时间里的平均速度。问题是：没有教师，这个平均速度的监督从哪里来？”

---

### 03 玩具（23–43 s，frames 690–1289）

**画面**

1. 0–2 s：完整双岛纸面；`P` 在原点；A/B 路径。
2. 1–3.5 s：沿 A 路径逐段画出蓝色切线；标 `v`。
3. 3–5 s：从 `P` 沿第一个切线走一大步，红色虚线，红叉，标 `miss`。
4. 5–7 s：橙色弦 `P → A` 画出，标 `u`；探针沿弦一步落到 A，绿色落点环。
5. 6.5–9 s：三条弦形成扇形：`P → A`、`P → B`、`P → 路径中点`。标 `r → B`、`r → earlier`、`r closer to t`。
6. 8–10 s：画外注 `chord ≠ tangent`；右侧三条观察逐条出现。
7. 8.5–10 s：底部清洁度带 `noise → data`，标 `paper t: 1 → 0`。

**屏幕字**

- `弦，不是切线。`
- `切线告诉你此刻往哪走；弦告诉你，从 P 到岛 A，这一整段时间平均往哪走。`
- 观察 1：`切线 v：瞬时速度。Flow Matching 每走一小步，都要重新评估一次网络。`
- 观察 2：`平均速度 u：弦 = 位移 ÷ 时间。一步从 P 到 A，不需要沿途每个点。`
- 观察 3：`双时间 (r, t)：同一个 P，去 A、去 B、或早一点停，弦都不同；u 依赖现在 t 和目的地 r。`
- `平均速度不是把切线加长；它把整段路径压成一条弦。`
- `所以网络要接：当前位置 z_t、现在的时间 t、想去的时间 r。`

**口播草稿**

“平均速度是位移除以时间；切线只描述此刻。它天然依赖两个时间：现在 t，和你想去的 r。同一个起点，去 A、去 B、早一点停，弦都不一样。”

**示意声明**

- 这是解释用 toy；参数是我们设的，不是论文实验。图注保留 `SCHEMATIC / TOY PARAMETERS OURS`。

---

### 04 重讲动机（43–60 s，frames 1290–1799）

**画面**

三张并排的方格纸实验：

1. `FLOW MATCHING / 01`：沿曲线很多小步；每一步一个蓝色切线与一个小点；底部 `dz/dt = v(z,t)`；右侧 `250×2 NFE` 作为常见多步参考。
2. `ONE BIG EULER STEP / 02`：同一条曲线，只沿第一个切线走一大步，红色虚线越走越偏，红叉；底部 `DISCRETIZATION ERROR · 离散误差`。
3. `CONSISTENCY / FLOW MAP / 03`：三只盒子 `网络自约束 → 时间课程 → 多阶段训练`；底部 `MORE MOVING PARTS`。一致性模型也能少步生成，只是训练链条更长。
4. 底部横幅：`能不能直接学「一段时间的平均速度」？`，右侧 chips `NO TEACHER` / `NO CURRICULUM`。

**屏幕字**

- `弯路，为什么要走很多步？`
- `边际速度场是弯的；Flow Matching 只学每一点的切线，采样只能靠积分。`
- `很多小步，沿切线积分`
- `每一步都要重新算一次 v；常见多步采样要几百次评估。`
- `粗步长，只信第一个切线；步长越大，落点越偏。`
- `自约束 + 时间课程；采样器不变，训练加网络约束与课程；链条更长。`
- `能不能直接学「一段时间的平均速度」？`

**口播草稿**

“边际速度场是弯的，Flow Matching 的网络只输出此刻的切线，所以采样必须积分；步长一大，就有离散误差。一致性/流映射加自约束和课程，训练链条更长。MeanFlow 问：能不能把平均速度直接当成学习对象？”

**事实边界**

- `250×2 NFE` 是论文表中 SiT/DiT 参考设置的 NFE，不是 MeanFlow 的训练步数。
- 第三个 panel 是机制示意，不是对某个具体一致性模型实验的复述；用 `schematic` 标注。

---

### 05 方法 I（60–87 s，frames 1800–2609）

**画面**

左侧同一张双岛 toy，右侧四条公式逐拍出现；已出现的公式降到 34% 透明度但保留在页面上。

1. **定义（0–5.6 s）**
   - 公式：`u(z_t,r,t) = 1/(t−r) ∫_r^t v(z_τ,τ) dτ`
   - toy：`P = z_t`，`A = z_r`，橙色弦 `u`；底部区间条标 `t` 与 `r`。
   - 字幕：`位移 ÷ 时间。u 不是切线，是弦。`
   - 黄色 marker 扫过公式。
2. **恒等式（5.9–11.3 s）**
   - 公式：`u = v − (t−r) du/dt`；`(t−r)du/dt` 用朱红。
   - 第二行：`d/dt[(t−r)u] = v`
   - toy：在 `P` 处画向量三角：蓝色 `v`、橙色 `u`、红色 `(t−r)du/dt`（从 `u` 的末端指回 `v` 的末端）。
   - 字幕：`对 (t−r)u 求导，再移项；不需要近似。`
3. **全导数 / JVP（11.7–17.3 s）**
   - 公式：`du/dt = v ∂z u + ∂t u`
   - 标注：`JVP tangent (v, 0, 1)`；`r` 固定，所以没有 `∂r u`。
   - toy：沿路径出现多个切线箭头。
   - Stamp：`JVP · ONE FORWARD-MODE DERIVATIVE`。
4. **训练目标（17.9–27 s）**
   - 主公式：`L(θ) = E || u_θ(z_t,r,t) − sg(u_tgt) ||²`
   - 目标：`u_tgt = v_t − (t−r)(v_t ∂z u_θ + ∂t u_θ)`
   - 朱红：`sg = stop-gradient`；小字 `v_t = ε − x`。
   - 字幕：`训练从不计算积分；只在推理时用一次 u 评估代替积分。`

**屏幕字**

- `把弦写成可训练的对象。`
- `AVERAGE VELOCITY / 定义`
- `MEANFLOW IDENTITY / 恒等式`
- `TOTAL DERIVATIVE / 全导数`
- `TRAINING OBJECTIVE / 目标`
- `NO INTEGRAL AT TRAINING · 训练只算恒等式和 JVP · 推理才用一次 u 评估`

**口播草稿**

“把平均速度定义成区间积分；对 (t−r)u 求导，就能得到精确恒等式：平均等于瞬时减去区间乘以平均速度的变化率。全导数沿 (v,0,1) 的 JVP 算；目标用网络自己的导数，但 stop-gradient 不让梯度穿过 JVP。监督仍然只是 Flow Matching 的条件速度 v_t = ε−x。”

**不要说的**

- 不要说“训练时精确计算了这个积分”。训练没有积分，只有恒等式和 JVP。
- 不要把恒等式说成近似；它对真实的 `u`、`v` 是精确的。网络是近似，目标是精确关系。
- 不要把 `sg` 说成“冻结网络”；它只阻止目标分支的二阶反传，参数仍然更新。

---

### 06 方法 II（87–105.349 s，frames 2610–3160）

**画面**

左侧三行流水线；右侧采样卡与 `(r,t)` 平面；底部四只“没有用到”的盒子。

1. **数据与两个时间**
   - `x ~ p_data`、`ε ~ N(0,I)` → `z_t = (1−t)x + tε`、`v_t = ε − x`。
   - 取 `t > r`；默认 `75% r = t`，`25% r ≠ t`（B/4 消融最好）。
   - 小字：`v_t 由真实图像和噪声构造，不是教师输出。`
2. **网络 + JVP**
   - 盒子：`u_θ(z_t, r, t)`。
   - 箭头：`JVP tangent (v_t, 0, 1)` → `du/dt = v_t ∂z u_θ + ∂t u_θ`。
   - 小字：`r 固定，所以没有 ∂r 项；一次前向模式微分，不是有限差分。`
3. **目标 + 损失**
   - `u_tgt = v_t − (t−r)(...)`；`sg(u_tgt)`；L2。
   - 小字：`sg 阻止对 JVP 的二阶反传；r = t 时目标退化为 v_t，网络同时学会瞬时速度。`
4. **右侧采样卡**
   - Stamp `1 NFE`。
   - `z_0 = z_1 − u_θ(z_1, 0, 1)`；`z_1 = ε ~ prior`；`one network call`。
   - 小字：`general r: z_r = z_t − (t−r) u_θ(z_t,r,t)`。
   - `(r,t)` 小平面：`r = t` 对角线；`75%` 在对角线，`25%` 非对角。
   - 文字：`r = t：u = v，JVP 项为 0，退化成 Flow Matching。`
5. **CFG 与成本**
   - `训练时 10% 丢类别；引导场直接学进网络。采样仍是一次前向。`
   - `JVP overhead < 20% training wall-clock (JAX / TPU)`；`trainable: all of u_θ · nothing frozen`。
6. **底部 `NOT USED IN MEANFLOW`**
   - 四只红划掉的盒子：`teacher`、`fake critic`、`precomputed pairs`、`curriculum`。
   - 右侧：`没有交替更新、课程或预计算对`。

**屏幕字**

- `一个网络，一次 JVP，没有老师。`
- `参数化 u_θ(z_t, r, t)；只用真实图像和高斯噪声，不用教师轨迹。`
- `NOT USED IN MEANFLOW`

**口播草稿**

“一个网络，接当前位置 z、当前时间 t、目标时间 r。训练时采两个时间，用一次 JVP 算网络自己的时间导数，目标加 stop-gradient。教师、假评论家、预计算对、课程，四样都不用。r=t 的样本让它同时学会瞬时速度。采样只跑一遍；CFG 在训练时学进场里。”

**实现细节（必须出现）**

- 可训练：整个 `u_θ`；冻结：无。
- 数据：真实图像 + 高斯噪声；没有教师输出。
- 损失：平方 L2，目标带 `sg`。
- 更新：一次反传到参数；JVP 需要一次额外的输入方向微分，论文报 <20% 训练开销。
- 时间采样：默认 25% 非对角；`r=t` 是 Flow Matching 锚点。
- 推理：1 NFE；2/4 步用同一递归，换中间 `r`。

---

### 07 证据（105.349–128 s，frames 3161–3839）

**画面**

- 大数字 `3.43`（FID-50K），下方 `1 NFE · XL/2 · 676M · 240 epochs · trained from scratch`。
- 朱红框：`CFG FOLDED INTO THE FIELD`；`不是 unguided；仍是一次网络评估。别把它读成「无引导的 3.43」。`
- 右侧 FID 轴：1 NFE 点 `6.17 / 5.01 / 3.84 / 3.43`；2 NFE 点 `2.93 / 2.20`；参考 `SiT-XL/2 2.06 @ 250×2`、`DiT-XL/2 2.27 @ 250×2`。
- 轴下小表：1 NFE 规模阶梯；2 NFE；reference。
- 朱红句子：`still behind strong multi-step systems：3.43 vs 2.06，差距缩小但没有消失。`
- 底部负结果：`0% r ≠ t → FID 328.91`（B/4 · 80 epochs · off the chart）；`两时间目标在承担主要工作。`
- CIFAR-10：`1 NFE · FID 2.92 · ~55M U-Net`，unconditional，no EDM preconditioner。
- Caveats：`JVP 训练开销 <20% wall-clock（JAX/TPU），不是推理成本`；`ImageNet/CIFAR only`；`论文和 OpenReview 都没有链接官方实现`。

**屏幕字**

- `一次前向，3.43。`
- `ImageNet-256×256 · class-conditional · FID-50K · lower is better`
- `CFG FOLDED INTO THE FIELD`
- `不是 unguided；仍是一次网络评估。`
- `CFG 消融（B/4 · 80 epochs）：无 CFG（ω=1）→ 61.06；ω=3 → 15.53。`
- `NEGATIVE RESULT / ABLATION：0% r ≠ t → FID 328.91`
- `still behind strong multi-step systems`
- `JVP / training cost · SCOPE / ImageNet-CIFAR only · CODE / no official implementation linked`

**口播草稿**

“一步 3.43，ImageNet-256 的 XL/2，676M，从零训练。注意：这个 3.43 是带 CFG 的一次前向，CFG 已经被学进场里，不是无引导的数字；不做 CFG 的消融差得多。两步 2.20 已经很近，但多步 SiT 仍然在 2.06。另一个信号是负结果：如果把两时间目标关掉，FID 直接掉到 328.91。代价是训练要 JVP；论文报小于 20% 的训练开销。”

**事实边界**

- `3.43`：1 NFE，ImageNet-256，class-conditional，XL/2 676M，FID-50K，240 epochs，CFG folded into the field，trained from scratch。
- `2.20`：2 NFE，XL/2+ 676M，1000 epochs。
- `2.93`：2 NFE，XL/2。
- `2.06` / `2.27`：SiT-XL/2 / DiT-XL/2，250×2 NFE，reference，不是同 NFE 对比。
- `328.91` / `61.06` / `15.53`：B/4，80 epochs，1-NFE 消融；不是最终模型结果。
- CIFAR-10：unconditional，1 NFE，FID 2.92，约 55M pixel U-Net，没有 EDM preconditioner。

**禁止**

- 不说 “3.43 FID at 1 NFE without CFG”。
- 不说 MeanFlow 打败多步 SiT/DiT；它只是缩小差距。
- 不把 B/4 消融数字当成最终结果。
- 不把第三方仓库叫 official。
- 不把 ImageNet 结果外推到 text-to-image / video。

---

### 08 综合（128–145.2 s，frames 3840–4355）

**画面**

- 左侧 `TEACHER-FREE / SCHEMATIC`：上方虚线教师盒被红线划掉；下方 `PRIOR → u_θ(z,r,t) → ONE STEP`。
- 右侧三段：
  1. `WHAT CHANGED`：一步模型可以从零训练；目标从“模仿分布”变成“满足场的恒等式”。
  2. `WHAT IT LEAVES OPEN`：从零训练贵；网络从第一层就要接 `(z,r,t)`；只在 ImageNet/CIFAR。
  3. `NEXT / D-06`：`已经很强的流模型，能不能直接改造成流映射？`；一个 DiT 盒子被虚线切成 `ENCODER / only t` 与 `DECODER / only r`，标 `reuse weights`。
- 底部：`DMD FAMILY teacher → student`；`MEANFLOW data → average velocity → flow map`；`same goal: fewer calls`。

**屏幕字**

- `老师被拿掉之后。`
- `WHAT CHANGED：一步模型可以从零训练：不需要教师、假评论家或蒸馏。目标从「模仿分布」变成「满足场的恒等式」。`
- `WHAT IT LEAVES OPEN：从零训练很贵；网络从第一层就要接 (z, r, t)；论文只覆盖 ImageNet / CIFAR。`
- `NEXT / D-06：已经很强的流模型，能不能直接改造成流映射？`
- `same goal: fewer calls`

**口播草稿**

“MeanFlow 证明了不用教师也能训一步模型。但它要求从零训练，而且网络从一开始就要接两个时间。于是下一集的问题变成：能不能复用已有的强流模型，把它直接改造成流映射？”

**交接**

- 下一集：Decoupled MeanFlow。编码器只看当前时刻，解码器只看目标时刻；权重复用。
- 不在这里引入 D-06 的具体数字；只预闪架构问题。

---

### 09 引用（145.2–150 s，frames 4356–4499）

**画面**

干净引用卡，淡入 6 帧，之后静态可读 4.6 s。

**屏幕字**

- `NEURIPS 2025 ORAL / PAPER`
- `Mean Flows for One-step Generative Modeling`
- `Zhengyang Geng, Mingyang Deng, Xingjian Bai, J. Zico Kolter, Kaiming He`
- `NeurIPS 2025 oral · arXiv:2505.13447`
- `NO OFFICIAL CODE LINKED FROM THE PAPER OR OPENREVIEW`
- `第三方仓库不是作者官方实现，不要标 official。`
- `SCHEMATIC DIAGRAMS / NOT PAPER FIGURES · 示意图为解释用，不是论文原图`
- `D-05 · MEANFLOW · 2′30″`

**口播草稿**

“NeurIPS 2025 oral，arXiv:2505.13447。论文和 OpenReview 都没有官方代码链接；第三方实现不要标 official。示意图是解释用，不是论文原图。”

---

## 4. 精确公式（与代码一致）

**平均速度**

```tex
u(z_t,r,t)=\frac{1}{t-r}\int_r^t v(z_\tau,\tau)\,d\tau
```

**恒等式**

```tex
u(z_t,r,t)=v(z_t,t)-(t-r)\frac{d}{dt}u(z_t,r,t)
```

**全导数 / JVP**

```tex
\frac{d}{dt}u(z_t,r,t)=v(z_t,t)\,\partial_z u+\partial_t u
```

JVP tangent：`(v, 0, 1)`（`z`、`r`、`t` 三个输入；`r` 固定）。

**损失**

```tex
\mathcal{L}(\theta)=\mathbb{E}\left\|u_\theta(z_t,r,t)-\operatorname{sg}(u_{\mathrm{tgt}})\right\|_2^2
```

```tex
u_{\mathrm{tgt}}=v_t-(t-r)\left(v_t\,\partial_z u_\theta+\partial_t u_\theta\right)
```

`v_t = ε − x`；`sg` 是 stop-gradient。

**采样**

```tex
z_r=z_t-(t-r)u_\theta(z_t,r,t)
```

1 NFE：

```tex
z_0=z_1-u_\theta(z_1,0,1),\qquad z_1=\epsilon\sim p_{\mathrm{prior}}
```

**CFG（场属性）**

```tex
v^{\mathrm{cfg}}(z_t,t\mid c)=\omega v(z_t,t\mid c)+(1-\omega)v(z_t,t)
```

训练时网络直接建模 `u^cfg`，采样仍是一次前向；CFG 不额外增加 NFE。

---

## 5. 证据表（全部为论文报告值）

ImageNet-256×256，class-conditional，latent DiT，FID-50K，CFG applied where applicable。

| Model | Params | NFE | FID ↓ |
|---|---:|---:|---:|
| MeanFlow-B/2 | 131M | 1 | 6.17 |
| MeanFlow-M/2 | 308M | 1 | 5.01 |
| MeanFlow-L/2 | 459M | 1 | 3.84 |
| MeanFlow-XL/2 | 676M | 1 | **3.43** |
| MeanFlow-XL/2 | 676M | 2 | 2.93 |
| MeanFlow-XL/2+ | 676M | 2 | **2.20** |
| SiT-XL/2 (reference) | 675M | 250×2 | 2.06 |
| DiT-XL/2 (reference) | 675M | 250×2 | 2.27 |

- 3.43 使用 CFG baked into the field；一次网络评估，不是 2-NFE guided sample。
- 2.20 来自 XL/2+，1000 epochs，2 NFE。
- CIFAR-10：unconditional，1 NFE，FID 2.92，约 55M pixel U-Net，no EDM preconditioner。
- B/4 80-epoch 消融：`0% r≠t` 328.91；`25%` 61.06；`50%` 63.14；`100%` 67.32。默认 25%。
- JVP 消融：正确 tangent `(v,0,1)` 61.06；错误 tangent 268.06 / 329.22 / 137.96。
- CFG 消融：ω=1.0 61.06；ω=3.0 15.53（B/4，80 epochs；不是最终模型）。
- JVP 成本：论文 B/4 的 JAX/TPU 实现报 0.045 → 0.052 s/iter，约 16% wall-clock，整体 <20%；这是训练成本。

---

## 6. Caveats（必须能在一句话里说清）

1. **不是蒸馏。** 教师、fake critic、预计算对、课程，全都不用；不要在 DMD 的教师–学生图里画它。
2. **3.43 带 CFG。** 引导场已经学进网络，不是无引导；no-CFG 消融差得多。
3. **仍落后多步模型。** 1 NFE 3.43 vs SiT 250×2 2.06；2 NFE 2.20 接近，但不是超过。
4. **JVP 有训练成本。** 需要 JVP 与 attention kernel 支持；论文报 <20%，不是免费。
5. **没有官方代码。** 论文与 OpenReview 都没有链接；第三方仓库不是 official。
6. **范围有限。** 只有 ImageNet/CIFAR；没有 text-to-image 或 video。
7. **venue 元数据冲突。** arXiv comments 仍写 “Tech report”；OpenReview 记录是 “NeurIPS 2025 oral”。引用卡用后者。

---

## 7. 画面 QA 清单

- [ ] 4500 帧 / 150.000 s / 30 fps / 1920×1080。
- [ ] 章节起点：`0, 10.124, 23, 43, 60, 87, 105.349, 128, 145.2`。
- [ ] 标题在 10.124 s 后落下；第二 drop 在 105.349 s 进入 evidence。
- [ ] 所有 Sequence 首尾相接，0–4500 无空隙、无黑帧。
- [ ] 每个 scene 的第 0 帧都有纸面/标题/toy 或公式底座，不是全空。
- [ ] 冷开场没有论文标题/摘要语言。
- [ ] toy 在第一个公式之前出现，并在方法 I/II 中复用。
- [ ] 教师/评论家只以“被移除/不使用”的形式出现。
- [ ] 公式在 1080p 可读；每条公式一个 beat；KaTeX 无溢出。
- [ ] `3.43` 旁边始终有 `CFG folded into the field` / `not unguided`。
- [ ] 负结果 `328.91` 标注 B/4、80 epochs、off the chart。
- [ ] 引用卡至少 4.5 s 可读；无官方代码声明可见。
- [ ] 所有示意图标 `SCHEMATIC`，没有论文原图。
- [ ] 无旧 dark/orange-black 样式泄漏。
