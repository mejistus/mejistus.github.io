# D-01 一步生成，怎么学会分布：逐拍脚本

**论文：** One-step Diffusion with Distribution Matching Distillation  
**作者：** Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman, Taesung Park  
**会议：** CVPR 2024, pp. 6613–6623  
**arXiv：** 2311.18828（v1 2023-11-30；v4 2024-10-04）  
**项目页：** https://tianweiy.github.io/dmd/  
**CVPR 记录：** https://openaccess.thecvf.com/content/CVPR2024/html/Yin_One-step_Diffusion_with_Distribution_Matching_Distillation_CVPR_2024_paper.html  
**格式：** 1920×1080 / 30 fps / 4500 帧 / 150.000 秒  
**状态：** 代码已实现；未运行 Remotion render / still / studio。

---

## 0. 统一视觉与玩具约定

- 纸面：暖纸 `#F3EEE3`，群青 `#1F3BE0`，朱红 `#D8472B`，绿 `#2E6B56`，芥末黄 `#E7B82B`。
- 标题：Noto Serif SC；DMD 字标/Latin 强调：Instrument Serif；正文：Noto Sans SC；标签：IBM Plex Mono。
- 同一个二维玩具贯穿全集：
  - 目标：两个绿色高斯岛 `A = (−2, 0)`、`B = (+2, 0)`，`σ = 0.35`，各占一半质量。
  - 先验：原点附近灰色高斯云，`σ = 1.1`。
  - 学生：橙色一步生成粒子。
  - 探针：蓝色粒子 `P`，始终从原点出发。
  - 路径：从原点分叉到两岛的弯曲 Y 形路径。
  - 清洁度带：左 `noise`，右 `data`，只表达系列统一的“清洁度”方向，不等同于某篇论文的 `t` 方向。
- 制作时给所有玩具图标注 `SCHEMATIC`。这些参数是本系列的示意，不是论文实验；论文 Figure 3 也有一个双峰示意，但没有给出这些混合参数。

**术语（本文件首次出现即用）：**

- **DMD**：Distribution Matching Distillation，本集讲的方法。
- **DM**：distribution matching，分布匹配项；本集里指用两个分数之差移动学生分布的那一项。
- **NFE**：network function evaluations，生成时网络前向的次数。1 NFE = 只调用一次学生网络。CFG 若分条件和无条件两次前向，应算 2 NFE。
- **FID / FID-50K**：Fréchet Inception Distance，越低越接近参考分布；FID-50K 指用 50k 个样本计算。不同数据集、分辨率、教师和评测代码下的 FID 不可直接比较。
- **LPIPS**：一种感知距离，DMD 用它做回归锚。
- **CFG**：classifier-free guidance，把条件与无条件预测做线性外推；DMD 的文生图模型在固定 CFG 下训练。
- **score（分数）**：`∇ₓ log p(x)`，指向密度更高的方向。
- **ODE**：常微分方程采样器；这里的配对 `y` 是教师用确定性 ODE 预先跑出来的端点。
- **mode-seeking**：最小化反向 KL 时，学生倾向于覆盖少数高密度模态，而不是铺满教师的全部模态。
- **drop**：BGM 的重拍；本集标题落在 10.124 s 的第一个 drop，证据章落在 105.349 s 的第二个 drop。
- **EDM / SD1.5**：EDM 是论文 ImageNet-64 使用的扩散教师（Karras 等人的 EDM）；SD1.5 是 Stable Diffusion v1.5。
- **Heun / PNDM**：教师预计算配对时使用的确定性 ODE 求解器。
- **HUD / kicker**：HUD 是画面顶部的固定章节条；kicker 是章节左上角的小节标签。

---

## 1. 逐拍脚本

### 01 冷开场：只给一次机会

**时间：** 0–10.124 s  
**帧：** 0–303  
**HUD：** `01 — COLD OPEN`

**画面：**

- 左侧大字；右侧 680×680 的双岛纸面。
- 灰色先验云在原点。蓝色探针 `P` 沿 Y 形左分支走 50 个小步，蓝色路径逐段画出，路径上留下 50 个刻度点；计数从 `00` 涨到 `50`。
- 走到岛 A 后，`P` 回到原点；一条橙色虚线只跳一次，落在两岛之间的空白处，红色叉号出现，标 `MISS / empty space`。
- 左侧网络调用计数从 `50` 变成 `1`。

**屏幕字（精确）：**

- Kicker：`01 / COLD OPEN / ONE JUMP`
- 标题：
  - `五十小步，能到岛上。`
  - `只跳一次，会落在哪？`
- 正文：`慢模型沿着弯曲的 Y 形路径，一小步一小步走到目标。一步生成器只有一次机会：从噪声直接跳到数据。`
- 计数：`NETWORK CALLS`，数字 `50` → `1`，标签 `50 → 1` / `0 → 50`
- 问题：`如果只准调用一次网络，怎样才算“到对了地方”？`
- 页脚：`ILLUSTRATIVE / 50 STEPS, NOT A PAPER SETTING`
- 玩具标签：`TOY UNIVERSE / TWO ISLANDS`，`FIG. 01 / SCHEMATIC`，caption `GREEN target · GRAY prior · BLUE probe P · ORANGE one-step jump`

**口播（中文）：**

> 慢模型可以走五十小步，沿着弯曲的路径一点点靠近岛屿。现在只允许一次网络评估：它从噪声直接跳，结果落在两个岛之间的空白处。要回答的是：一步之后，概率质量落在哪里。能不能画出一张图，只是更弱的问题。

**运动：** 路径逐段画、探针连续移动、计数跳动、橙色跳跃线生长、MISS 叉号落下、问题条上浮。

**来源/注意：** 50 步是示意，不是论文设定；论文的 ImageNet 教师是 512 NFE，文本模型用 50 步 PNDM 等不同设置。冷开场不出现论文标题或摘要语言。

---

### 02 标题：DMD

**时间：** 10.124–23 s  
**帧：** 304–689  
**HUD：** `02 — TITLE`

**画面：**

- `DMD` 以 Instrument Serif 斜体大字压印出现，蓝色小方块作句点。
- 下方蓝色横线；再下方英文全称与中文标题。
- 右侧 540×540 小纸面：两岛、Y 路径、一根橙色箭头从原点直达 B，标 `G(z)`；右下角盖 `1 NFE / ONE JUMP`，下面小字 `NFE = ONE NETWORK FORWARD`。
- 标题落点对齐 10.124 s 的 BGM impact；`DMD` 在章节第一帧开始压入。

**屏幕字（精确）：**

- Kicker：`02 / TITLE / ONE-SENTENCE THESIS`
- 字标：`DMD` + `DISTRIBUTION MATCHING DISTILLATION`
- 中文标题：`一步生成，` / `怎么学会分布`
- 副题：`不复制某一条去噪轨迹，而是让一步生成器的输出分布，向教师靠拢；再用成对回归锚住模态。`
- 问题条：`分布像——具体怎么量？`
- 角标：`CVPR 2024 / arXiv:2311.18828`
- 印章：`1 NFE / ONE JUMP`
- 印章下小字：`NFE = ONE NETWORK FORWARD`
- 页脚提示：`接下来：一个小实验，让其中一个岛先消失。`

**口播（中文）：**

> DMD 换的是目标：让一步生成器的输出分布像教师。教师的五十步不必压成一步，每个噪声也不必复制同一条轨迹。可是“分布像”具体怎么量？

**运动：** 字标从下方压入并去模糊；蓝线横向画出；副题上浮；橙色箭头画出；印章落下。

**来源/注意：** 标题、副题与方法名；论文身份在引用卡给出。不在标题拍讲完整历史。

---

### 03 玩具：两个岛，丢了一个

**时间：** 23–43 s  
**帧：** 690–1289  
**HUD：** `03 — TOY`

**画面：**

- 640×640 双岛纸面；灰色先验云；橙色学生云；蓝色探针 `P` 在原点。
- 0–5 s：橙色粒子从先验附近收拢，全部压到 A；B 出现红色虚线圆、叉号，标 `B / EMPTY`。
- 5–10 s：在 A 上方出现分数罗盘：蓝色 `s_real`、朱红 `s_fake`、黑色 `descent`；一部分橙色粒子被推向两岛之间，B 仍基本空着。
- 10–15 s：两个岛上出现绿色菱形“成对教师端点”，标 `paired y`；橙色粒子分成两团，向 A、B 移动。
- 15–20 s：两岛都被橙色粒子覆盖；探针 `P` 沿右分支走到 B；绿色印章 `BOTH MODES / KEPT`。
- 底部并排：图例 + 清洁度带（左 noise，右 data）。

**屏幕字（精确）：**

- Kicker：`03 / TOY / ONE SMALL EXAMPLE`
- 标题：`两个岛，只准留住一个？`
- 副题：`同一个二维小实验，先只看分布匹配；再加上成对回归。参数是本系列的示意图，不是论文实验。`
- 步骤 01：
  - `01 / DISTRIBUTION MATCHING ALONE`
  - `反向 KL 重罚“学生有、教师没有”，却允许漏掉一个模态。橙色粒子全挤到 A，B 空着。`
- 步骤 02：
  - `02 / ADD THE SCORE DIFFERENCE`
  - `蓝箭头指向真实密度，红箭头指向学生自己的堆积处。两者之差把质量往 B 推；只靠它，B 仍然不稳。`
- 步骤 03：
  - `03 / ADD THE PAIRED LPIPS ANCHOR`
  - `教师预先跑好的 (z, y) 成对出现。回归把每个噪声锚到一个具体端点，两个岛都被占住。`
- 结论：`分布匹配移动质量；回归守住模态。`
- 结论补充：`这个玩具只回答“为什么要两项”。下一章再把两项写成可反传的梯度。`
- 印章：`BOTH MODES / KEPT`
- 页边注：`反向 KL 是 mode-seeking 的：覆盖一个教师模态的收益有限，漏掉一个模态的惩罚却可以很小。这是“只做 DM 会丢岛”的直觉。`
- 玩具 caption：`A = (−2, 0) · B = (+2, 0) · σ = 0.35 · ORANGE = one-step student`

**口播（中文）：**

> 先只看分布匹配：反向 KL 会重罚“学生有、教师没有”的地方，却允许漏掉教师的一个模态。橙色粒子全挤到 A，B 空着。加上两个分数之差，质量开始往 B 走，但 B 仍不稳。最后加上教师预计算的成对端点，LPIPS 回归把两个岛都锚住。分布匹配负责移动质量，回归负责守住模态。

**运动：** 学生云连续收拢/分流；罗盘箭头画出；成对端点弹出；探针沿右分支移动；印章落下。避免任何超过 4 秒的静止。

**来源/注意：** 玩具是我们设计的解释示意；论文正文的 Figure 3 也是双峰示意，但未给出这些参数。反向 KL 的 mode-seeking 解释是教学直觉，不是论文定理陈述。

---

### 04 重讲动机：复制轨迹，贵；也没有必要

**时间：** 43–60 s  
**帧：** 1290–1799  
**HUD：** `04 — WHY`

**画面：**

- 左右两块 800×450 的纸面面板，顶部细线，不用深色卡片。
- 左：`COPY / 1:1 PAIRS` 小纸面；四个橙色学生点用虚线连到四个绿色教师端点，线缓慢流动；下方写成本。
- 右：`MATCH / DISTRIBUTION` 小纸面；两岛都有橙色点；四条红虚线故意在 A/B 之间交叉，表示不需要一一对应；橙色点缓慢呼吸。
- 底部一条横向结论，右端 `NEXT → SCORE`。
- 右下盖绿色 `NO 1:1 MAP / DISTRIBUTION ONLY`。

**屏幕字（精确）：**

- Kicker：`04 / RE-MOTIVATE / WHY NOT COPY THE PATH?`
- 标题：`复制轨迹，贵；也没有必要。`
- 副题：`教师可以把一个噪声带到某个具体端点；但“把整个分布教会学生”不需要逐点复制这条路。`
- 左面板：
  - `COPY THE TRAJECTORY`
  - `每个噪声样本，教师都要跑一次 ODE，生成一个配对的 y。`
  - `存储、计算、配对，都按样本计。路径越细，成本越高。`
  - `COST ∝ PAIRS × ODE STEPS`
- 右面板：
  - `MATCH THE DISTRIBUTION`
  - `学生只要把质量放到两个岛上；哪个橙色点对应哪个绿色点，不重要。`
  - `约束更少，自由度更大。路径可以不同，分布必须对上。`
  - `GOAL: p_fake ≈ p_real`
- 底部：`轨迹只是教师的中间产物；目标分布才是要学的东西。`
- 标签：`NEXT → SCORE`
- 页脚：`PAIR PRECOMPUTE / 18 ODE STEPS CIFAR-10 · 256 IMAGENET · 50 LAION (PAPER SETTINGS; USED FOR LPIPS REGRESSION)`
- 印章：`NO 1:1 MAP / DISTRIBUTION ONLY`

**口播（中文）：**

> 要复制轨迹，每个噪声都要教师跑一次 ODE，生成一个配对端点；存储和计算都按样本增长。DMD 的做法是：不必逐点复制。只要输出分布对上，路径可以不同。注意：DMD 仍然用预计算对做回归锚，但这不是主目标，回归只是防止模态被丢掉。

**运动：** 面板上浮；配对虚线缓慢流动；右侧学生点呼吸；底部结论和标签依次出现；印章落下。

**来源：** 配对预计算步数来自 `../fact-sheet.md` §4.6：CIFAR-10 用 Heun 18 步，ImageNet 用 256 步，LAION 用 PNDM 50 步。

---

### 05 方法 I：两个分数之差

**时间：** 60–87 s  
**帧：** 1800–2609  
**HUD：** `05 — METHOD I`

**画面：**

- 左侧 980 px 公式列；右侧 620×620 同一张双岛纸面。
- 步骤轨：`01 KL` → `02 SCORES` → `03 DIFFUSE` → `04 UPDATE`，当前步骤蓝色加长。
- 公式每次只出现一组；右侧玩具持续轻微呼吸，避免静止。
- 步骤 1：两岛 + 橙色学生云全在 A；绿色虚线标 `teacher mass exists here too`。
- 步骤 2：分数罗盘出现；蓝色 `s_real`、朱红 `s_fake`、黑色 `descent`；橙色云缓慢向中间漂。
- 步骤 3：在 `(0.5, 1.25)` 处出现加噪光环 `x_t`；底部出现清洁度带，红色 `t` 标记缓慢移动；带下用 mono 小字标 `DMD: larger t = noisier`。
- 步骤 4：从罗盘到原点画一条黑色虚线，标 `∂G/∂θ`；一个黑色小点沿虚线回到 `G`。

**屏幕字（精确）：**

- Kicker：`05 / METHOD I / THE FORCE`
- 标题：`把“像不像”写成两个分数之差。`
- 步骤轨：`01 KL`、`02 SCORES`、`03 DIFFUSE`、`04 UPDATE`

#### Step 1（60–66.5 s）

- 小标：`APPROXIMATE REVERSE KL / THE TARGET`
- 公式：

\[
D_{\mathrm{KL}}\left(p_{\mathrm{fake}}\,\|\,p_{\mathrm{real}}\right)
=
\mathbb{E}_{x\sim p_{\mathrm{fake}}}
\left[
\log\frac{p_{\mathrm{fake}}(x)}{p_{\mathrm{real}}(x)}
\right]
\]

- 定义：`p_fake` = 一步生成器输出 `x = Gθ(z)` 的分布；`p_real` = 冻结教师所代表的数据分布；不要求逐点对应。
- 直觉框：`直觉：反向 KL 重罚“学生有、教师没有”，却允许“教师有、学生没有”。只做这一项，学生可以丢掉一个模态。`
- 小标：`INTUITION / WHY THE REGRESSION TERM IS NEEDED`

#### Step 2（66.5–73 s）

- 小标：`EXACT GRADIENT / BEFORE DIFFUSION`
- 公式：

\[
\nabla_\theta D_{\mathrm{KL}}
=
\mathbb{E}_{z\sim\mathcal{N}(0,I),\;x=G_\theta(z)}
\left[
-\left(s_{\mathrm{real}}(x)-s_{\mathrm{fake}}(x)\right)
\frac{\partial G_\theta(z)}{\partial\theta}
\right]
\]

- 等价写法：`(s_fake − s_real) · ∂G/∂θ`
- `TWO SCORES`：`score = ∇ₓ log p(x)。真分数指向真实密度，假分数指向学生自己的密度。`
- `STOP-GRAD`：`两项分数都当常数；只有 ∂G/∂θ 把梯度带回学生。梯度下降沿负方向，实际位移是 s_real − s_fake。`
- 小标：`NO BACKPROP THROUGH THE TEACHER OR THE FAKE MODEL`

#### Step 3（73–80 s）

- 小标：`DIFFUSE / COMPARE AT NOISE LEVEL t`
- 公式：

\[
x_t=\alpha_t x+\sigma_t\epsilon,
\qquad
x=G_\theta(z),
\qquad
\epsilon\sim\mathcal{N}(0,I)
\]

\[
s_{\mathrm{real}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{base}}(x_t,t)}{\sigma_t^2}
\]

\[
s_{\mathrm{fake}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{fake}}^\phi(x_t,t)}{\sigma_t^2}
\]

- `μ_base / FROZEN TEACHER`：`均值预测模型，用来读真实分数。`
- `μ_fake^φ / ONLINE`：`跟着当前学生更新；下一章讲它怎么训。`
- 小字：`t ~ U(0.02T, 0.98T) · T = 1000 · PAPER SETTINGS`

#### Step 4（80–87 s）

- 小标：`PRACTICAL / DIFFUSED GRADIENT`
- 公式：

\[
\nabla_\theta D_{\mathrm{KL}}
\simeq
\mathbb{E}_{z,t,x,x_t}
\left[
w_t\,\alpha_t
\left(s_{\mathrm{fake}}(x_t,t)-s_{\mathrm{real}}(x_t,t)\right)
\frac{\partial G_\theta(z)}{\partial\theta}
\right]
\]

\[
w_t
=
\frac{\sigma_t^2}{\alpha_t}
\frac{C\,S}{\left\|\mu_{\mathrm{base}}(x_t,t)-x\right\|_1}
\]

- 说明：`C = 通道数，S = 空间位置数；分母是教师的 L1 去噪误差。论文说这一权重比两个常见选择在 CIFAR-10 上把 FID 改善了 0.9（Table 2 右）。`
- 小标：`ONE GENERATION → ONE RE-NOISE → TWO SCORE CALLS → ONE BACKPROP`

**口播（中文）：**

> 目标是最小化学生分布与教师分布之间的反向 KL。把 KL 对生成器参数求导，会得到两个分数之差，乘上生成器的雅可比。真分数把样本引向真实密度，假分数指向学生自己堆积的地方；两者之差就是梯度里的力。注意符号：公式里写的是 `s_fake − s_real`；梯度下降走反方向，所以实际位移是 `s_real − s_fake`。为了在扩散模型上实现，我们把生成的 `x` 加噪到 `x_t`，用冻结的 `mu_base` 和在线 `mu_fake` 读出两个分数，再加时间权重 `w_t`。两项分数都 stop-grad，只有 `∂G/∂θ` 把学习信号带回学生。

**运动：** 公式淡入；步骤轨加长；玩具呼吸；罗盘/光环/回传点依次出现；清洁度带上的 `t` 标记缓慢移动。

**来源：** arXiv v4 §3.1–3.4，Eqs. 1–9；`../fact-sheet.md` §4.5。`T=1000`、`0.02T–0.98T`、`w_t` 与 `λ_reg` 均按论文设定。

---

### 06 方法 II：冻结、训练、循环

**时间：** 87–105.349 s  
**帧：** 2610–3160  
**HUD：** `06 — METHOD II`

**画面：**

- 顶部三只“角色盒”：
  - 蓝：`μ_base(x_t,t)`，`REAL SCORE / TEACHER`，`FROZEN`；
  - 橙：`Gθ(z)`，`STUDENT / GENERATOR`，`TRAINABLE`；
  - 红：`μ_fake^φ(x_t,t)`，`FAKE SCORE / ONLINE`，`TRAINABLE`；右下角嵌入同一张双岛小图（A 有橙色点，B 空），标 `p_fake` / `B empty`。
- 中段四站循环：`① SAMPLE` → `② RE-NOISE` → `③ UPDATE G` → `④ UPDATE φ`，底部一条回环箭头回到 ②。
- 下方两条数据流：
  - `STREAM A / UNPAIRED`：`z → x → x_t → s_fake & s_real → DM grad`；
  - `STREAM B / PAIRED`：`(z_ref, y_ref) ~ D → x_ref = Gθ(z_ref) → LPIPS`。
- 右上：初始化与推理小注；`1 NFE / INFERENCE` 印章。
- 右侧红色页边注：显存代价。

**屏幕字（精确）：**

- Kicker：`06 / METHOD II / THE LOOP`
- 标题：`谁冻结，谁训练，数据从哪来。`
- 右上：
  - `INIT / COPY TEACHER WEIGHTS · G DROPS TIME CONDITIONING · G(z)=μ_base(z,T−1)`
  - `INFERENCE / x = Gθ(z) · NO SAMPLER · ONE CALL`
- 印章：`1 NFE / INFERENCE`
- 角色盒：
  - `REAL SCORE / TEACHER`，`μ_base(x_t,t)`，`MEAN PREDICTOR`，`提供 s_real；权重从初始化到结束都不更新。`，`FROZEN`
  - `STUDENT / GENERATOR`，`Gθ(z)`，`ONE-STEP MAP`，`去掉时间条件；一次前向；初始化时复制教师权重。`，`TRAINABLE`
  - `FAKE SCORE / ONLINE`，`μ_fake^φ(x_t,t)`，`ONLINE MEAN PREDICTOR`，`初始化复制教师；在去梯度的学生样本上训练，追当前 p_fake。`，`TRAINABLE`
- 循环头：`LOOP / ONE GENERATOR UPDATE + ONE FAKE UPDATE`，`NO CURRICULUM / 1:1 UPDATES`
- 四站：
  - `① SAMPLE`：`z ~ N(0,I)`，`x = Gθ(z)`；`无条件噪声；文生图时再加提示词。`
  - `② RE-NOISE`：`x_t = α_t x + σ_t ε`；`x 先 detach；t ~ U(0.02T, 0.98T), T=1000。`
  - `③ UPDATE G`：`∇θ(D_KL + 0.25 L_reg)`；`DM 项内含 w_t α_t(s_fake−s_real)∂G/∂θ；回归用预计算 pairs。`
  - `④ UPDATE φ`：`‖μ_fake^φ(x_t,t) − x_0‖₂²`；`x_0 = sg(Gθ(z))；只在去噪损失上更新假模型。`
- 数据流：
  - `STREAM A / UNPAIRED`：`z → x → x_t → s_fake & s_real → DM grad`；`蒸馏循环里不取新的真实图像。`
  - `STREAM B / PAIRED`：`(z_ref, y_ref) ~ D → x_ref = Gθ(z_ref) → LPIPS`；`y 是教师 ODE 预计算输出：CIFAR 18 步 / ImageNet 256 步 / LAION 50 步。`
- 公式：
  - `L_denoise^φ = ‖μ_fake^φ(x_t,t) − x_0‖₂²,  x_0 = sg(Gθ(z))`
  - `L_G = D_KL + 0.25 · E_{(z,y)~D}[LPIPS(Gθ(z), y)]`
- 页边注：`COST / 生成器和假分数模型都要微调，两个扩散模型同时在显存。论文把显存列为限制。`

**口播（中文）：**

> 教师冻结；生成器和假分数模型训练。循环里有两股数据：无配对的假样本走分布匹配，配对的教师输出走 LPIPS。假模型先把学生输出 detach，再加噪、去噪，追当前学生分布；生成器则用两个分数之差，加上 0.25 的回归项更新。推理时只跑学生一次，没有采样器。代价是两个扩散模型同时在显存里。

**运动：** 三个角色盒依次落位；循环四站依次出现；回环箭头画出；两条数据流和两条公式依次出现；印章落下；假模型盒里的双岛小图持续轻微呼吸。

**来源：** `../fact-sheet.md` §4.6，Algorithm 1，Eqs. DMD-6–DMD-8。初始化、冻结/训练、数据流、假模型更新均按论文；1:1 更新、无课程学习按论文描述。

---

### 07 证据：一次前向，离教师还有多远？

**时间：** 105.349–128 s  
**帧：** 3161–3839  
**HUD：** `07 — EVIDENCE`

**画面：**

- 第二个 drop 落在 `2.62` 上：大数字从模糊中压入，蓝色下划线画出。
- 左侧 ImageNet 数字与 512→1 的评估刻度；中间 COCO 数字；右侧 20 FPS 与延迟数字。
- 下方消融表；右侧一张 300×300 的同款双岛小图，B 空，红圈；下方标 `B EMPTY → FID 5.61 (IMAGENET-64)`。
- 最右是限制清单；底部结论。
- `100×` 用红色印章，明确写 `NFE, NOT LATENCY`。

**屏幕字（精确）：**

- Kicker：`07 / EVIDENCE / PAPER-REPORTED, NOT REPRODUCED`
- 标题：`一次前向，离教师还有多远？`
- ImageNet：
  - `2.62`
  - `FID-50K / IMAGENET-64×64 / CLASS-CONDITIONAL / 1 NFE`
  - `EDM teacher: 2.32 @ 512 NFE`
  - `within 0.30`
  - `512 EVALS → 1`
  - `EVALUATIONS, SCHEMATIC / NOT LATENCY`
- COCO：
  - `11.49`
  - `FID / MS COCO-30k / 512×512 / ZERO-SHOT`
  - `SD1.5 / CFG 3 / 1 NFE`
  - `Teacher: 8.78`
  - `gap remains`
- 吞吐/延迟：
  - `20 FPS`
  - `512×512 / FP16 / hardware not specified`
  - `0.09s vs 2.59s`
  - `≈30× lower latency (Table 3)`
  - 印章：`100× = NFE, NOT LATENCY`
- 消融：
  - 表头：`ABLATION / 1 NFE / FID-50K`，`LOWER IS BETTER`
  - 列：`CONFIG` / `IMAGENET-64` / `CIFAR-10`
  - `full DMD`：`2.62` / `2.66`
  - `w/o regression`：`5.61` / `5.58`
  - `w/o distribution matching`：`9.21` / `3.82`
- 小图：`w/o REGRESSION`，`1 MODE`，`B EMPTY → FID 5.61 (IMAGENET-64)`
- 限制：
  - `COCO teacher 8.78 still beats 11.49.`
  - `Two diffusion models in memory.`
  - `Fixed guidance; one-step only.`
  - `20 FPS: the GPU is not named.`
  - `Quality gap to finer discretizations remains.`
- 结论：`消融就是论据：去掉回归，第二个岛消失。`
- 结论补充：`ImageNet-64 上 FID 从 2.62 退到 5.61；CIFAR-10 从 2.66 退到 5.58。论文的 LPIPS vs L2 是 2.66 vs 2.78。`
- 页脚：`ALL NUMBERS PAPER-REPORTED. FID SETTINGS DIFFER BY ROW; DO NOT COMPARE ACROSS DATASETS.` / `NFE = NETWORK FUNCTION EVALUATIONS`

**口播（中文）：**

> ImageNet-64 上，DMD 一步 2.62，教师 512 步 2.32，差 0.30。COCO 上一步 11.49，教师 8.78，仍有差距。20 FPS 是 512×512、FP16，论文没有说显卡。延迟表里 0.09 秒对 2.59 秒，约 30 倍；摘要里的 100 倍是网络评估次数，不是实测延迟。消融也很直接：去掉回归，FID 退到 5.61，第二个岛也没了。

**运动：** 大数字压入；下划线画；延迟数字与印章；表格三行依次出现；小图与限制条目错开出现；B 空圈缓慢脉冲；结论上浮。

**来源：** `../fact-sheet.md` §4.7；arXiv v4 Tables 1–4、Appendix I。`2.62`、`2.32 @ 512`、`11.49`、`8.78`、`0.09/2.59`、`20 FPS`、消融数字均为论文报告值。

---

### 08 综合：把一步变成分布问题

**时间：** 128–145.2 s  
**帧：** 3840–4355  
**HUD：** `08 — SYNTHESIS`

**画面：**

- 左侧 590×590 双岛全景：两岛都满；探针 `P` 从原点沿右分支走到 B；成对端点仍在；绿色印章 `BOTH MODES / KEPT`。
- 右侧三条总结，逐条出现；下面两个问题；再下面是 D-02 卡片。
- 底部左侧一行斜体结论：`方向 + 覆盖 = 一步的分布。`

**屏幕字（精确）：**

- Kicker：`08 / SYNTHESIS / WHAT DMD CHANGED`
- 标题：`把“一步”从轨迹问题，改成分布问题。`
- 总结：
  - `01 / MATCH, NOT COPY`：`学生不必复现教师的某一条轨迹；只要输出分布靠近教师。`
  - `02 / TWO SCORES, ONE GRADIENT`：`冻结真分数、在线假分数；差值经 ∂G/∂θ 回到学生。两项分数都不回传。`
  - `03 / ANCHOR THE MODES`：`LPIPS 回归把两个岛都钉住；λ_reg = 0.25，报告里不能省。`
- 问题：
  - `LEFT OPEN / NEXT TWO EPISODES`
  - `CFG 为什么在实践里是引擎？`
  - `一步的容量够不够？`
- 边界：`边界：只做一步；CFG 固定；两个扩散模型进显存；文本到图像仍与教师有差距。`
- 下一集卡：`NEXT / D-02`，`谁在真正做蒸馏`
- 命名脚注：`NAMING / THIS IS DMD (CVPR 2024). DMD2 IS A DIFFERENT FOLLOW-UP PAPER.`
- 印章：`BOTH MODES / KEPT`
- 最终行：`方向 + 覆盖 = 一步的分布。`

**口播（中文）：**

> DMD 留下的建模选择，是把一步生成从“复制轨迹”改成“匹配分布”，再用回归锚住模态。它留下两个问题：CFG 为什么是实践里的引擎？一步的容量够不够？下一集从这里继续。

**运动：** 探针走右分支；三条总结依次出现；问题、下一集卡依次上浮；最终行淡入；双岛粒子轻微呼吸。

**来源：** `../series-bible.md` D-01 的交接；问题对应 D-02（CFG）与 D-03（容量）。不在这里引入新数字或新结论。

---

### 09 引用：论文与说明

**时间：** 145.2–150 s  
**帧：** 4356–4499  
**HUD：** `09 — CITATION`

**画面：**

- 纸面引用卡：顶部蓝色粗线，左上 `09 / CITATION — D-01`。
- 英文标题两行；作者一行或两行；会议 / 页码 / arXiv；项目页、arXiv、CVPR 记录；示意图免责声明。
- 右侧淡蓝色 `D-01` 大字水印。
- 卡片在 8–14 帧内上浮完成，之后静止，保证至少 4.5 秒可读。

**屏幕字（精确）：**

- Kicker：`09 / CITATION — D-01`
- 标题：`One-step Diffusion with Distribution Matching Distillation`
- 作者：`Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Frédo Durand, William T. Freeman, Taesung Park`
- 地点：`CVPR 2024 · pp. 6613–6623 · arXiv:2311.18828`
- 链接：
  - `project  tianweiy.github.io/dmd`
  - `paper  arxiv.org/abs/2311.18828`
  - `record  openaccess.thecvf.com · CVPR 2024 · pp. 6613–6623`
- 免责声明：`Schematic diagrams; not paper figures. Toy parameters are illustrative, not the paper's experiment. All numbers are paper-reported; FID depends on dataset, resolution, teacher, guidance, and evaluation code.`
- 页脚：`DISTILLATION NOTES / D-01 OF 06 / PAGE 01`

**口播（中文）：**

> 论文与项目页在卡片上；示意图是解释用，不是论文原图。论文报告了所有数字；FID 的设定随数据集、分辨率、教师和评测代码变化。

**运动：** 只做一次 10 帧上浮与蓝线绘制，随后保持可读；不做花哨转场。

**来源：** `../fact-sheet.md` §4.1；CVPR 2024 正式记录。

---

## 2. 公式与符号核对

### 2.1 反向 KL

\[
D_{\mathrm{KL}}\left(p_{\mathrm{fake}}\,\|\,p_{\mathrm{real}}\right)
=
\mathbb{E}_{x\sim p_{\mathrm{fake}}}
\left[
\log\frac{p_{\mathrm{fake}}(x)}{p_{\mathrm{real}}(x)}
\right]
\]

- `p_fake`：`Gθ(z)` 的输出分布。
- `p_real`：冻结教师/基模型代表的数据分布。
- 目标写作反向 KL；实现时只能拿到近似梯度，因为它依赖在线假分数与扩散加噪，见下。

### 2.2 精确梯度（扩散之前）

\[
\nabla_\theta D_{\mathrm{KL}}
=
\mathbb{E}_{z\sim\mathcal{N}(0,I),\;x=G_\theta(z)}
\left[
-\left(s_{\mathrm{real}}(x)-s_{\mathrm{fake}}(x)\right)
\frac{\partial G_\theta(z)}{\partial\theta}
\right]
\]

- `s_real(x) = ∇ₓ log p_real(x)`；`s_fake(x) = ∇ₓ log p_fake(x)`。
- 代数等价：`(s_fake − s_real) · ∂G/∂θ`。
- 两项分数在实现中都 stop-grad；只有 `∂G/∂θ` 把梯度带回学生。
- 符号方向：梯度里是 `s_fake − s_real`；梯度下降走反方向，实际位移是 `s_real − s_fake`。不要把它说成“沿着 s_fake 走”。

### 2.3 扩散加噪与两个分数

\[
x_t=\alpha_t x+\sigma_t\epsilon,
\qquad
x=G_\theta(z),
\qquad
\epsilon\sim\mathcal{N}(0,I)
\]

\[
s_{\mathrm{real}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{base}}(x_t,t)}{\sigma_t^2},
\qquad
s_{\mathrm{fake}}(x_t,t)
=
-\frac{x_t-\alpha_t\mu_{\mathrm{fake}}^\phi(x_t,t)}{\sigma_t^2}
\]

- `μ_base`：冻结的均值预测模型，读真实/教师分数。
- `μ_fake^φ`：在线均值预测模型，读当前学生分数；`φ` 是它的参数。
- `α_t, σ_t`：扩散 schedule 系数。
- `t ~ U(T_min, T_max)`，`T_min=0.02T`，`T_max=0.98T`，`T=1000`。
- 注意：DMD 的 `t` 越大噪声越强；画面底部的清洁度带是系列统一的“左噪声、右数据”，不要把它当成论文 `t` 的箭头。

### 2.4 实用扩散梯度

\[
\nabla_\theta D_{\mathrm{KL}}
\simeq
\mathbb{E}_{z,t,x,x_t}
\left[
w_t\,\alpha_t
\left(s_{\mathrm{fake}}(x_t,t)-s_{\mathrm{real}}(x_t,t)\right)
\frac{\partial G_\theta(z)}{\partial\theta}
\right]
\]

\[
w_t
=
\frac{\sigma_t^2}{\alpha_t}
\frac{C\,S}{\left\|\mu_{\mathrm{base}}(x_t,t)-x\right\|_1}
\]

- `C`：通道数；`S`：空间位置数。
- 分母是教师的 L1 去噪误差。论文说这个归一化比两个常见选择在 CIFAR-10 上改善 FID 0.9（Table 2 右）。
- 这是“可实现的近似”，不要把它叫作精确梯度。

### 2.5 假模型去噪损失

\[
\mathcal{L}_{\mathrm{denoise}}^\phi
=
\left\|\mu_{\mathrm{fake}}^\phi(x_t,t)-x_0\right\|_2^2,
\qquad
x_0=\mathrm{sg}(G_\theta(z))
\]

- `sg` = stop-gradient。
- 假模型在去梯度的学生样本上训练，追当前 `p_fake`；训练时按与基模型相同的 diffusion-timestep 权重加权。

### 2.6 生成器最终目标

\[
\mathcal{L}_G
=
D_{\mathrm{KL}}
+
\lambda_{\mathrm{reg}}
\mathbb{E}_{(z,y)\sim\mathcal{D}}
\left[
\mathrm{LPIPS}(G_\theta(z),y)
\right],
\qquad
\lambda_{\mathrm{reg}}=0.25
\]

- `D`：预计算配对集；`y` 是教师 ODE 对噪声 `z` 的确定性输出。
- `λ_reg=0.25`。
- 回归不是可选项：去掉它，ImageNet-64 FID 5.61，CIFAR-10 5.58；完整模型是 2.62 / 2.66。

---

## 3. 数字与设定

| 设定 | 模型 | NFE | 指标 | DMD | 对照 |
|---|---|---|---:|---|---:|
| ImageNet-64×64, class-conditional | EDM teacher | 1 vs 512 | FID-50K | **2.62** | teacher 2.32 @ 512 NFE |
| CIFAR-10, class-conditional | EDM-style | 1 | FID-50K | **2.66** | no-DM 3.82；no-regression 5.58 |
| ImageNet-64×64, class-conditional | EDM teacher | 1 | FID-50K | **2.62** | no-DM 9.21；no-regression 5.61 |
| MS COCO-30k, 512×512, zero-shot | SD1.5, CFG 3 | 1 | FID | **11.49** | teacher 8.78 |
| MS COCO-30k, 512×512, zero-shot | SD1.5, CFG 8 | 1 | FID / CLIP | **14.93 / 0.320** | teacher 13.45 / 0.322 |
| 512×512, FP16 | SD1.5 student | 1 | throughput | **20 FPS** | hardware not specified |

- 文本到图像延迟：**0.09 s vs 2.59 s**，约 **30×**（Table 3）。
- 摘要的 **“100×”** 是 neural network evaluations 的减少，不是实测延迟。
- ImageNet-64 的 512→1 是 NFE 减少；屏幕标 `EVALUATIONS, SCHEMATIC / NOT LATENCY`。
- 文本训练：约 36 小时，72 张 A100；LAION-Aesthetics-6.25+（CFG 3）与 LAION-Aesthetics-6+（CFG 8）。
- LPIPS vs L2 回归：CIFAR-10 上 2.66 vs 2.78；LPIPS 是报告默认。
- 权重归一化：CIFAR FID 改善 0.9（Table 2 右）。

**FID 不可跨行直接比较。** 每行的数据集、分辨率、教师、guidance 和评测代码不同；屏幕只主张“在它的设定下”。

---

## 4. 必须保留的限制与“不要 claim”

- **100× 不是延迟。** 摘要的 100× 是 NFE；实测延迟约 30×。屏幕上必须同时出现 `100× = NFE, NOT LATENCY` 与 `≈30× lower latency`。
- **不是纯分布匹配。** 报告的 DMD 需要 LPIPS 回归；去掉回归会丢模态。不要说“DMD 只靠 DM”。
- **不是严格 data-free。** 蒸馏循环不取新的真实图像，但回归用教师预计算的 `(z, y)`。不要说“完全不用数据/不用教师”。
- **没有追平教师。** ImageNet-64 接近（2.62 vs 2.32），COCO 仍落后（11.49 vs 8.78）。不要写“达到教师质量”。
- **20 FPS 是硬件未说明的 FP16 吞吐。** 不要当通用延迟数字。
- **只做一步。** DMD2 后来加多步；不要把多步能力归给 DMD。
- **DMD2 ≠ Decoupled DMD ≠ DMD。** 本集是 DMD（CVPR 2024）；DMD2 是另一篇（NeurIPS 2024）；Decoupled DMD 是 ICLR 2026 的另一篇。不要把 DMD2 的 1.28 / 8.35 当成本集数字。
- **显存代价。** 生成器和假模型都要微调，两个扩散模型同时在显存。
- **固定 guidance。** 文生图模型在固定 CFG 下训练，推理没有自由旋钮。
- **质量差距仍在。** 论文承认与更细的扩散离散化有差距。
- **没有独立复现。** 论文报告了所有数字；本集没有复现实验。

---

## 5. 来源

- arXiv v4 HTML：https://arxiv.org/html/2311.18828  
  - §3.1–3.4，Eqs. 1–9，Algorithm 1。
  - §4.1–4.3，Tables 1–4。
  - §5；Appendix B、F、I。
- 项目页：https://tianweiy.github.io/dmd/
- CVPR 2024 正式记录：https://openaccess.thecvf.com/content/CVPR2024/html/Yin_One-step_Diffusion_with_Distribution_Matching_Distillation_CVPR_2024_paper.html
- 本系列 `../fact-sheet.md` §4（DMD）。
- 本系列 `../series-bible.md` D-01 九拍（九个章节）大纲与共享玩具宇宙。

---

## 6. 制作与渲染检查

- 文件：`src/episodes/special-topics/distillation-to-few-step/dmd/`（`index.tsx`、`meta.ts`、`components.tsx`、`scenes/*`）。
- 章节起点：`0, 10.124, 23, 43, 60, 87, 105.349, 128, 145.2`。
- 整数帧边界：`0, 304, 690, 1290, 1800, 2610, 3161, 3840, 4356, 4500`；九段之和 4500。
- 标题落在 10.124 s；第二个 drop 落在 105.349 s（证据章第一帧 3161）。
- HUD 章节号与画面 kicker 01–09 逐拍一致。
- 所有玩具图带 `SCHEMATIC`；所有数字带设定；不出现论文原图。
- 不新增音频；BGM/SFX 由 `InkShell` 负责。
- 渲染时串行、单集；检查 4500 帧、150.000 s、解码干净、无空白帧、公式不溢出。
