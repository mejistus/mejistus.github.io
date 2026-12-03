# D-06 流模型本来就是流映射

**论文：** *Decoupled MeanFlow: Turning Flow Models into Flow Maps for Accelerated Sampling*  
**作者：** Kyungmin Lee, Sihyun Yu, Jinwoo Shin  
**单位 / 会场：** KAIST · ICLR 2026 Poster  
**arXiv：** 2510.24474  
**官方代码：** https://github.com/kyungmnlee/dmf  
**官方权重：** https://huggingface.co/kyungmnlee/dmf  
**形式：** 1920×1080 / 30 fps / 150.000 s / 4500 frames  
**视觉：** Ink & Paper；共享双岛纸面；本集新增 encoder / decoder 时间接口图层  
**术语：** DMF = Decoupled MeanFlow（不是 DMD）；NFE = network forward evaluations；MG = model guidance；FM = flow matching；MF = MeanFlow；REPA = representation alignment 预训练；FID = Fréchet Inception Distance

> 说明：以下口播是按中文 4.5–5.5 字/秒写的，不包含音乐和音效。所有数字均来自 arXiv v1 的事实表；示意图是我们的解释图，不是论文原图。

---

## 01 冷开场：切线不是流映射

**时间：** 0.000–10.124 s（0–304）  
**画面：** 同一张双岛纸面。灰色 prior、两个绿色岛、探针 P 在弯曲 Y 路径的起点。蓝色小箭头沿路径标出瞬时速度。  
**动作：** 40 个切线小步慢慢把 P 带向岛 A；镜头停住。第 6 秒，一支橙色大箭头从 P 沿初始切线跳出去，落点用红叉标“off the target”。随后一条绿色虚线弦从 P 直指 A，标“the jump we need”。

**口播：**

> 一个预训练流模型，只会指此刻的切线。沿着它走几十小步，粒子才拐到岛上。只给一步，切线不是目的地。

**屏幕字：**

- `SAME PAPER / D-06`
- `TANGENT ≠ FLOW MAP`
- `MANY SMALL STEPS ≈ 40 NFE`
- `PRETRAINED FLOW MODEL: (x_t,t) ↦ v`

**事实边界：** 这里没有出现论文标题、作者或摘要。40 NFE 是解释用的代表性数量，不是 DMF 的实验设置。

---

## 02 标题：Decoupled MeanFlow

**时间：** 10.124–23.000 s（304–690）  
**画面：** 标题压印；右侧一个 12-block 示意图，上半 9 个 block 接 `t`，下半 3 个接 `r`，中间用红色虚线切开；侧边写“weights reused / no new backbone”。  
**动作：** “流映射”三个字下面扫过绿色马克笔线。问题栏在 16 秒左右出现。

**口播：**

> Decoupled MeanFlow 的答案很克制：不改主干，只把时间条件拆开。编码器看现在 t，解码器看目标时刻 r。问题只剩一个：只改接线，信息够不够？

**屏幕字：**

- `DECOUPLED MEANFLOW`
- `流模型本来就是流映射`
- `NO TEACHER / NO NEW BACKBONE`
- `DECOUPLED MEANFLOW ≠ DMD / NO ONLINE CRITIC`
- `THE QUESTION: 只改时间条件，信息够不够？`

**事实边界：** “不改主干”指不新增一个流映射网络；实际做法是切分已有 DiT，并改写时间条件。不能口播成“完全不改架构、零参数变化”。

---

## 03 小例子：两道门，同一个盒子

**时间：** 23.000–43.000 s（690–1290）  
**画面：** 左：双岛 toy，P 在 A 分支上；两条橙色/绿色弦从同一个 P 出发，分别落到中间时刻 `x_r (r closer)` 和 `r=0` 的数据端点。右：一个 DiT 被画成 `fθ` 与 `gθ` 两道门，中间只传一个 `h`。  
**动作：**

1. 8 秒前：门和 `x_t → h → uθ` 路径出现。
2. 约 5 秒：同一个 `h` 配不同 `r`，落点沿同一条分支改变。强调 `r` 是目标时刻，不是类别。
3. 11.7 秒：右下出现 1 / 2 / 4 NFE 步数示意，三条路径共用同一个起点和终点。

**口播：**

> 先看两道门。前半 f 拿到当前粒子 x_t 和时间 t，压出一个 h，回答“我在哪”。后半 g 只拿 h 和后续目标时刻 r，回答“去哪”。同一个 h，换 r，只会换落点，不会换当前状态。一个模型，因此能走 1、2、4 步。

**屏幕字：**

- `ENCODER / fθ(x_t,t) / “WHERE AM I?”`
- `DECODER / gθ(h,r) / “WHERE TO LAND?”`
- `r CHANGE THE JUMP, NOT THE CURRENT STATE`
- `r = 后续目标时刻 / NOT CLASS`
- `ONE MODEL, THREE STEP BUDGETS`
- `THE TWO GATES ARE ONE SPLIT DiT, NOT TWO NETWORKS.`

**事实边界：** 两道门是示意图；论文的实际切分是 DiT 的前 `d` 个 block 与其余 block。图中 12 个 block 不代表真实深度；L/2 消融的最佳切分是 24 层中 18 层 encoder。

---

## 04 重讲动机：难的是时间接口

**时间：** 43.000–60.000 s（1290–1800）  
**画面：** 左：MeanFlow 的 stack，每个 block 都挂 `t` 和 `r`，红色 stamp“from scratch / re-adapt the whole stack”。右：DMF 的同一个 stack，中间切一刀，前段只接 `t`，后段只接 `r`，绿色 stamp“weights reused, no teacher”。  
**动作：** 中间出现一刀的 `d` 标记；底部出现 encoder / decoder 的分工总结。

**口播：**

> MeanFlow 从一开始就让每个 block 同时接 t 和 r，所以要重训整套时间接口。DMF 不这么干：流模型本来已经把“我在哪”编码得很好；切一刀，把“去哪”交给后段。不是蒸馏，没有教师，也没有 critic。

**屏幕字：**

- `MEANFLOW: 每个 block 都接 t 和 r / from scratch`
- `DMF: 只切一刀 / 前 d 个 block 只接 t / 后段只接 r`
- `不是蒸馏：预训练模型是初始化，不是 teacher`
- `DATA: ImageNet real images · no teacher outputs · no fake critic`
- `前半负责“我在哪”，后半负责“去哪”`

**事实边界：** DMF 不是 DMD。DMF 没有 online fake critic；损失里没有教师分数。预训练流模型是初始化，后续仍要 fine-tune。

---

## 05 方法 I：一步是一条弦

**时间：** 60.000–87.000 s（1800–2610）  
**画面：** 左侧仍是双岛 toy，P 在弯曲路径上；蓝色 tangent、绿色 average-velocity chord 与 `x_r` 同时标出。右侧依次出现四条公式。

**口播：**

> 流模型把瞬时速度积成路径。流映射把这个积分，换成一次平均速度：x_r 等于 x_t 加上 r 减 t 乘 u。训练仍用 MeanFlow 恒等式；JVP 给出 u 对时间的全导数，target 端停梯度。真正改的只有架构：u 等于解码器 g，作用在编码器 f 的输出上；f 只接 t，g 只接 r。复用同一个 timestep embedding。

**公式屏幕字：**

普通流模型：

```tex
\frac{d}{dt}x_t=v_\theta(x_t,t),\qquad
x_r=x_t+\int_t^r v_\theta(x_\tau,\tau)\,d\tau
```

流映射：

```tex
x_r=x_t+(r-t)\,u_\theta(x_t,t,r)
```

MeanFlow 目标（target 端 stop-gradient）：

```tex
\mathcal{L}_{\mathrm{MF}}(\theta)
=\mathbb{E}_{x_t,r}\left[
\left\|u_\theta(x_t,t,r)-v(x_t,t)
-(r-t)\frac{d}{dt}u_\theta(x_t,t,r)\right\|_2^2\right]
```

解耦架构：

```tex
u_\theta(x_t,t,r)=g_\theta\!\left(f_\theta(x_t,t),r\right)
```

实现小注：

```tex
\log\!\left(e^{-\phi(t,r)}\|e\|_2^2+1\right)+\frac{\phi(t,r)}{2},
\qquad e=u_\theta-v-(r-t)\frac{d}{dt}u_\theta
```

**口播强调：**

- `t=1` 是噪声，`r=0` 是数据；所以 `r-t < 0`。
- `f` 是前 `d` 个 DiT block，只看 `t`；`g` 是余下 block，只看 `r`。
- 目标仍沿用 MeanFlow；DMF 的创新点在“谁接收哪个时间”，不是另起一个损失。
- “no new network”不等于“完全不训练”：还要做 FM + MF fine-tune。

**事实边界：** 不要把 `du/dt` 说成精确积分；训练里是 JVP 和恒等式，不是逐步积分。

---

## 06 方法 II：切一刀，然后微调

**时间：** 87.000–105.349 s（2610–3161）  
**画面：** 左侧五段流程：pre-trained flow model → FM warm-up → split d/ℓ → FM + MF fine-tune → deploy at 1/2/4 NFE。右侧“WHO IS TRAINED?”表：reused / trained / ablation / data。  
**动作：** 画到 SPLIT 时，18/24 的 mini split 出现；画到 FINE-TUNE 时，右侧 `NO TEACHER` stamp 出现。

**口播：**

> 转换分两段：先有预训练流模型或做 FM 热身；再把前 d 个 block 接到 t，后段接到 r。然后全量微调：FM 和 MF 分开采样噪声与时间步，加 model guidance，时间提案让 r 靠近 0。数据是真实 ImageNet；最终版本没有冻结 encoder，decoder-only 只是消融。

**屏幕字：**

- `STAGE 1 / FM WARM-UP`：标准 flow-matching；初始化，不是蒸馏。
- `STAGE 2 / SPLIT + FM + MF`：前 `d` 个 block 只接 `t`，余下只接 `r`。
- `REUSED`：预训练 block 权重 + timestep embedding。
- `TRAINED`：最终全量微调 encoder + decoder + timestep embedding + learned φ；没有冻结主干。
- `ABLATION`：decoder-only 冻结 encoder，转换快，8 步更好，1 步仍受限。
- `DATA`：ImageNet 真实图像；没有 teacher outputs，没有 fake critic。
- `class dropout + model guidance`：引导在训练时写进流映射。
- `FM 与 MF 分别采样 noise / timesteps`；共享会 destabilize。
- `time proposal: logit-normal, max t / min r; default (μ1,μ2)=(0.4,−1.2)`。
- `model guidance` 训练时折进场里；推理不需要单独 CFG pass。
- `512²: QK norm + RMSNorm`；这是独立模型。
- `deploy: Euler or restart; same weights support 1, 2, 4 steps`.

**事实边界：** 这里的“conversion”不是零训练；最终仍要长 fine-tune。`decoder-only` 不是最终结果。

---

## 07 证据：1 / 2 / 4 步

**时间：** 105.349–128.000 s（3161–3840）  
**画面：** 左边 1/2/4 步的阶梯示意；右边四个大数字 2.16 / 2.12 / 1.51 / 1.68，下方参考 2.83 和 1.37。黄色条件板从一开始就可见，红色 stamp 打着“NOT FROM SCRATCH”。

**口播：**

> DMF-XL/2+ 在 256² 的一步 FID 是 2.16，512² 是 2.12；四步是 1.51 和 1.68。NFE 从 434 降到 4，超过一百倍，但不是实测延迟。普通 DMF-XL/2 的一步是 2.83；2.16 依赖强 REPA 初始化、guidance 和长微调，不是从零。四步仍高于参考 1.37，一步还有伪影。

**屏幕字（所有数字带设定）：**

| 设置 | NFE | FID ↓ |
|---|---:|---:|
| DMF-XL/2+ · ImageNet 256² | 1 | **2.16** |
| DMF-XL/2+ · ImageNet 512² | 1 | **2.12** |
| DMF-XL/2+ · ImageNet 256² | 2 | 1.64 |
| DMF-XL/2+ · ImageNet 512² | 2 | 1.75 |
| DMF-XL/2+ · ImageNet 256² | 4 | **1.51** |
| DMF-XL/2+ · ImageNet 512² | 4 | **1.68** |
| DMF-XL/2 · 240 epochs · 256² | 1 | 2.83 |
| SiT-XL/2+REPA reference · 256² / 512² | 434 / 460 | 1.37 |

- `FID-50K`
- `>100× FEWER NFE`：434 / 4 ≈ 108.5；`NOT WALL-CLOCK LATENCY`。
- `2.16 REQUIRES: strong REPA-pretrained SiT init + model guidance + long fine-tune (compute)`。
- `NOT FROM SCRATCH · NOT VANILLA DMF`
- `4-step 1.51 is still above 1.37; 1-step artifacts are reported.`
- `ImageNet only; 512² uses a separate QK-normalized model.`

**事实边界：** 不能把 2.16/2.12 说成从零训练的结果；不能把 1.51 说成实测 100× 延迟；不能略掉一步伪影和 1.37 参考。

---

## 08 综合：两条路线接上

**时间：** 128.000–145.200 s（3840–4356）  
**画面：** 左栏 DMD：teacher → fake critic → distilled student，标“distribution distillation”。右栏 MeanFlow → DMF：real data → pretrained flow model → split → flow map，标“direct flow-map conversion”。底部一行大号系列收束句；下方六个序号 D-01…D-06，当前一集高亮。  
**动作：** 128–134 秒展示两条路线；134.3 秒之后，收束句和“same goal / fewer calls”出现；139.3 秒盖“series close / 6 of 6”章。

**口播：**

> DMD 是分布蒸馏，DMF 是直接流映射转换。两条路不是同一个方法，却在同一个目标会合：更少的网络评估。DMF 把强流模型改造成流映射，也继承它的强弱项。少步不是某一个损失，而是分布、时间、容量、误差和架构的共同问题。

**屏幕字：**

- `DMD LINE / DISTRIBUTION DISTILLATION`
- `MEANFLOW → DMF / DIRECT FLOW-MAP CONVERSION`
- `same goal / fewer calls`
- `少步不是某一个损失，而是分布、时间、容量、误差和架构的共同问题。`
- `SERIES CLOSE / 6 OF 6`

**事实边界：** 这是关系总结，不引入新的实验结果。DMD 依赖教师和 critic；DMF 依赖预训练流模型、真实数据和微调。两条路都还没有解决所有少步问题。

---

## 09 引用与结束卡

**时间：** 145.200–150.000 s（4356–4500）  
**画面：** 左侧大号 `D-06 / END OF SERIES` 与一句“流模型本来就是流映射”；右侧完整论文卡。全部文字从第 4356 帧起即静态可读，不做长入场动画。  
**口播：**

> 代码和权重已公开；示意图不是论文原图。系列到这里结束。

**卡片文字：**

```text
Decoupled MeanFlow:
Turning Flow Models into Flow Maps for Accelerated Sampling

Kyungmin Lee, Sihyun Yu, Jinwoo Shin
KAIST · ICLR 2026 Poster · arXiv:2510.24474

Code:    github.com/kyungmnlee/dmf
Weights: huggingface.co/kyungmnlee/DMF

FID 2.16 (ImageNet 256², 1 NFE) / 2.12 (ImageNet 512², 1 NFE)
ImageNet only; 1-step artifacts reported; >100× is NFE, not latency

SCHEMATIC DIAGRAMS; NOT PAPER FIGURES.
TOY PARAMETERS ARE OUR OWN ILLUSTRATION.
```

---

## 口播与事实检查清单

- [x] 标题、作者、单位、ICLR 2026 Poster、arXiv 编号完整。
- [x] 冷开场无标题/摘要语言。
- [x] toy 先于公式；probe P、双岛和弯曲 Y 路径复用。
- [x] 解释 `r` 是目标时刻，不是类别。
- [x] 解释 encoder 只接 current `t`，decoder 只接 subsequent target `r`。
- [x] 解释“decoupled”是同一 DiT 的时间条件拆分，不是两个独立网络。
- [x] 说明预训练权重复用、最终全量微调、decoder-only 消融、真实 ImageNet 数据。
- [x] 1 NFE 2.16 / 2.12，4 NFE 1.51 / 1.68，2.83 plain，1.37 reference 均带设定。
- [x] `>100×` 标为 fewer NFE，不是 latency。
- [x] 2.16 明确依赖 REPA、model guidance、长微调；不称为 from scratch。
- [x] 1-step artifacts、ImageNet only、512² 独立模型、fine-tune compute 均出现。
- [x] 结尾连接 DMD 与 DMF，并给出系列收束句。
- [x] 所有示意图标 `SCHEMATIC`；无论文原图或伪造模型输出。
- [x] 无音频导入；音乐和音效由 `InkShell` 提供。
EOF