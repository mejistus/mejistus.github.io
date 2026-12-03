# D-03 把时间去分段 — 脚本

**论文：** Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals  
**作者：** Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang  
**单位：** SenseTime Research; Beihang University  
**发表：** CVPR 2026, pp. 41667–41676  
**arXiv：** 2510.27684（v1 2025-10-31；v3 2026-03-25）  
**项目页：** https://x-niper.github.io/projects/Phased-DMD/  
**数字来源：** arXiv v3 HTML，Tables 1–3、6。未逐行对照 CVPR camera-ready PDF。

**术语：** SNR（信噪比）；NFE（网络前向次数）；SGTS（随机梯度截断）；CFG（classifier-free guidance）；DMD（分布匹配蒸馏）；DMD2（DMD 的多步改进版）；teacher（冻结教师）；fake（在线学习的假分数模型）；MoE（混合专家）；LoRA（低秩适配器）；FSDP（分片数据并行）；FID-to-base / FVD-to-base（相对基座输出的距离）；OF（平均光流幅度）；DD（VBench 动态程度）。

**片长：** 150.000 s / 4500 frames / 30 fps / 1920×1080  
**章节：** 0, 10.124, 23, 43, 60, 87, 105.349, 128, 145.2  
**视觉：** Ink & Paper；暖纸、双岛 toy、四段 SNR 带、KaTeX；所有示意图标 `schematic`。

---

## 口播总原则

- 先说人话，再上符号。每个公式出现前，画面里已经有同一个 toy 的对应状态。
- 中文负责论证，英文负责技术标签；不中英混切成句。
- 三个不能丢的限制：FID/FVD 是相对基座；主结果仍是 2-phase + SGTS；Qwen 上不是全面胜出。

---

## 01 冷开场（0–10.124 s / 0–303）

**目的：** 先让“容量 vs 稳定性”的两难可见，不出现论文标题。

**画面**

- 左侧：共享双岛 toy（绿岛 A/B、灰色先验、橙色学生、蓝色探针 P），下方一条四段清洁度带。
- 橙色学生只有一个专家，却横跨四段；云团糊在中间，岛 B 外有红色虚线圈，标 `detail missing`。
- 右侧：大字“一个学生，装不下四个噪声段。”
- 三块小图依次出现：
  1. `1 NFE`（一次网络前向）：一个节点，红色容量条溢出；
  2. `4 NFE`：四节点链，红色括号 `activation memory ×4`；
  3. `SGTS`（随机梯度截断）：只有一个节点记 `∂`，红字 `j=1 → 又退化成一步`。
- 底部问题：“能不能分段学，却不把整条链一起反传？”

**口播**

> 一个学生，一次前向，要同时学会结构、分叉、细节，视频还要学会运动。  
> 装不下，就会糊，或者掉一个模式。  
> 那就多走几步？可整条链一起反传，显存和计算都上去了，训练也更不稳。  
> 随机截断看似省显存，但抽到 j=1 时，这次更新又变回一步蒸馏。  
> 能不能分段学，却不把整条链一起反传？

**屏幕字**

- 一个学生，装不下四个噪声段。
- 1 NFE / 4 NFE / SGTS
- CAPACITY WALL

**声音：** 标题前不出现论文名；10.124 s 的 impact 留给标题。

---

## 02 标题（10.124–23 s / 304–689）

**目的：** 命名方法、给一句话论点、提出本集问题；顺手和 progressive distillation 划清界限。

**画面**

- 大号 `Phased DMD`（Instrument Serif；DMD 斜体）。
- 中文标题“把时间去分段”。
- 一句话：“把 SNR（信噪比）切成子区间，每段一个专家，各学一小跳。”
- 问题：“每一段怎么训练，才不会把分数学歪？”
- 底部四段带，四个专家印章 E1–E4 依次落下；右上 `4 NFE`、`CVPR 2026` 印章。
- 右侧 margin note：不是 progressive distillation；progressive 逐轮减少采样步数，这里切的是 SNR 区间。

**口播**

> 这篇叫 Phased DMD。它的答案不是让一个学生学全程，而是把 SNR 切成四段，每段放一个专家。  
> 每个专家只学一小跳，分布匹配发生在每个中间时刻。  
> 但这里有个新问题：没有干净样本的时候，假分数模型怎么学？  
> 注意，它不是 progressive distillation：progressive 减的是步数，这里切的是噪声区间。

**屏幕字**

- PHASED DMD / 把时间去分段
- 4 NFE · CVPR 2026
- NOT PROGRESSIVE DISTILLATION

---

## 03 玩具（23–43 s / 690–1289）

**目的：** 让“一个专家 vs 四个专家”在同一张纸上发生；引入论文的 1-D 四点 toy。

**画面**

- 左侧大 toy + 四段带。
- 0–8 s：一个专家尝试覆盖四段。探针走完整条带，橙色云团仍是模糊团；两岛都糊，岛 B 细节丢失；红色容量括号横跨四段。
- 8–9 s：一个专家裂成四个；红色括号断开。
- 9–17 s：E1–E4 逐个落到四段；探针依次穿过。云团从模糊团 → 两瓣 → 锐化 → 双岛 + 运动箭头。
- 17–20 s：四个 `E / OWN BAND` 印章落下；底部结语“同一张纸，同一批岛；新增的只是四段 SNR 带。”
- 右下：论文 1-D toy 的 setup inset：`x0 ∈ {−1,0,1,2}`，四点绿色刻度；标 `SCHEMATIC REDRAW`。

**口播**

> 还是这张纸，还是两个岛。现在把底部的时间带切成四段。  
> 一个专家想全包：高噪声段要结构，低噪声段要细节，中间要分叉，视频还要运动。结果就是两头都顾不好。  
> 换成四个专家：E1 管结构，E2 管分叉，E3 管锐化，E4 管细节和运动。探针按顺序走，每个专家只学自己那一小跳。  
> 右下是论文自己的 1-D toy：四个离散值，−1、0、1、2。先记住它，方法部分会用来看三种训练目标。

**屏幕字**

- 一条时间带，四段清洁度。
- ONE EXPERT / ALL BANDS → FOUR EXPERTS / ONE BAND EACH
- 01 结构 · 02 分叉 · 03 锐化 · 04 细节
- x0 ∈ {−1,0,1,2}

---

## 04 重讲动机（43–60 s / 1290–1799）

**目的：** 把“为什么直接多步会不稳”讲清楚；把 SGTS 的 one-step degeneration 和 phase partition 放在同一屏对比。

**画面**

- 左：DMD2 / SGTS 面板。
  - 四步链；骰子每轮抽 `j`；只有最后一步记 `∂`，前面全是 `∂=0`。
  - 红色括号 `FULL UNROLL / MEMORY ×4`；下方 `forward: j steps / backward: 1 step (truncated)`。
  - 小字：“j=1 时，整条多步链退化成一 次一步 DMD；重复出现，就丢多样性。”
- 右：Phased 面板。
  - 四段带；每段一个专家、一个 `∂G_k recorded`；前面的专家标 `FROZEN`。
  - 绿字：“梯度深度 = 每段 1 步；容量来自分工，不是来自整链反传。”
- 中间 `vs`；底部一句：“随机截断优化的是代理目标；分段把责任写进结构。”
- 底部 caveat：主结果 4-step / 2-phase 仍用 SGTS；只有 4-phase 变体避开它，但更复杂。

**口播**

> DMD2 的多步做法里，SGTS 每次随机抽一个步数 j，整条链往前跑，但只让最后一步记梯度。  
> 省显存，没错。可 SGTS 优化的是截断后的代理目标，不是完整的多步梯度。抽到 j=1，这次更新就退化成一步 DMD；多来几次，多样性就没了。  
> Phased 的做法不是把整条链反传，而是把 SNR 切开：每段只训练当前专家，前面的专家冻结。梯度深度是每段一步，容量来自分工。  
> 但注意：论文主表是 4-step、2-phase，仍然用 SGTS；只有 4-phase 消融完全避开它。不要把主结果说成“没有梯度截断”。

**屏幕字**

- SGTS / one-step degeneration / reverse nested intervals
- 每段 1 个梯度步
- MAIN: 4-step / 2-phase (still SGTS)

---

## 05 方法 I（60–87 s / 1800–2609）

**目的：** 三个关键式子，每个都从同一个 toy 的局部状态出发；重点讲清“子区间里的分数匹配”到底在匹配什么。

**画面结构**

- 左侧常驻：双岛 toy + 四段清洁度带；下方 `SubintervalAxis`，高亮 phase `k=2`、`s=t_2`、红色重加噪括号 `t ∈ (t_2,1)`。
- 右侧四段式进度条：`01 SUBNET → 02 GRADIENT → 03 TARGET → 04 CLAMP`。
- 同一时间只让一个主公式处于全亮；其他内容退到灰。

### 05A 一个阶段 = 一个子区间（60–67 s）

**画面**

- 标题：“第 k 个专家，只把分布从 t_{k−1} 推到 t_k。”
- 公式：
  `x_t = α_{t|s} x_s + σ_{t|s} ε, s = t_k`
  `α_{t|s} = α_t / α_s, σ²_{t|s} = σ_t² − α²_{t|s} σ_s²`
- 右侧注：重加噪 `t` 从 `t_k` 一直取到 1，不是只取 `(t_k, t_{k−1})`；这是 reverse nested interval。
- 红色“NOT THIS”框：`t ~ T(t_k, t_{k−1})` 划掉。

**口播**

> 先看第 k 段。它把分布从较噪的 t_{k−1} 推到较干净的 t_k。  
> 重加噪时，t 不是只在本段里取，而是一直取回 t=1。原因是假模型要在更噪的层级上也能估计分数。论文叫它 reverse nested interval。

### 05B 生成器梯度（67–76 s）

**画面**

- 标题：“同一个 DMD 力，换成第 k 段的假分数。”
- 主公式：
  `∇_{φ_k} D_KL ≈ E[w_{t|t_k}(T(x_t,t) − F_{θ_k}(x_t,t)) ∂G_{φ_k}/∂φ_k]`
- 权重：
  `w_{t|t_k} = α_t α_{t|t_k} / (α_t σ_t + σ_t²)`
- 四个彩色 chip：`T` 冻结教师（蓝）、`F_k` 第 k 段 fake（红）、`G_k` 当前专家（橙）、`pipeline_k` 前面冻结专家（灰）。
- 小 score compass：蓝 T 箭头、红 F_k 箭头、橙 Δ 箭头。
- 高亮 `F_k`：每个 phase 有自己的 fake，不是共享一个 F。

**口播**

> 生成器的更新还是 DMD 的力：教师分数减假分数。但现在是在第 k 段的中间时刻做，假分数也换成第 k 段自己的 F_k。  
> T 冻结；F_k 是这个 phase 的 fake；G_k 是当前专家；前面的专家由 pipeline_k 跑完就冻结。  
> 这里最容易讲错：不要把所有 F 说成同一个模型。

### 05C 子区间分数匹配（76–82 s）

**画面**

- 标题：“没有干净 x0，就用 x_s 和 ε 造目标。”
- 主公式：
  `L_sub = E || ψ(x_t,t) − ( (α_s²σ_t + α_tσ_s²)/(α_s²σ_{t|s}) ε − (1/α_s) x_s ) ||²`
- 条件：`s=t_k`，`t>s`，`x_t = α_{t|s}x_s + σ_{t|s}ε`。
- 右侧红框：naive target `||ψ − (ε − x_s)||²` 划掉；“忽略条件转移，分数被系统性带偏。”
- 底部小字：fake 在中间时刻仍然无偏，DMD 的 A2（fake 分数无偏）假设才成立。

**口播**

> 到中间阶段，没有干净的 x0。你不能再用 ε − x0 当目标，因为 x0 不在手里。  
> 论文的做法是：用当前边界 x_s 和噪声 ε，按条件转移反解出一个条件目标。  
> 直接拿 ε − x_s 当目标，会忽略 x_t 和 x_s 之间的转移，分数被带偏。这就是 paper 的 1-D 实验要展示的。

### 05D clamped 形式 + 1-D 对照（82–87 s）

**画面**

- 主公式：clamped loss，`clamp(1/σ²_{t|s}) ∈ [0,10]`。
- 右侧小曲线：`1/σ²` 随 `t→s` 爆炸，芥末色水平线 `clamp ≤ 10`。
- 底部 1-D inset 三种轨迹：
  - 蓝：full interval；
  - 绿虚线：correct subinterval，贴住蓝线；
  - 红：naive target，明显弯走。
- 标注：4-layer MLP，width 512，200 trajectories，100-step Euler；`SCHEMATIC REDRAW OF FIG. 2`。

**口播**

> 但 t 趋近 s 时，σ 趋近 0，1/σ² 会爆。论文把权重夹在 0 到 10，同时把残差乘上 σ，得到数值稳定的 clamped 形式。  
> 右下是论文的 1-D 四点 toy。蓝色是全区间，绿色虚线是正确子区间，红色是朴素目标。绿色基本贴住蓝色，红色弯走。  
> 子区间分数匹配必须用对目标；目标错了，轨迹就会弯走。

**屏幕字**

- SUBNET / GRADIENT / TARGET / CLAMP
- F_k 是第 k 段自己的 fake
- correct ≈ full / naive bends

---

## 06 方法 II（87–105.349 s / 2610–3160）

**目的：** 讲清阶段、专家、MoE 路由、冻结/训练、更新比和数据；把“主结果 2-phase”钉死。

**画面**

- 顶部：`MAIN RESULT / 4 STEPS · 2 PHASES`；右上 `K=4 SHOWN FOR CLARITY`。
- 四列 phase 流水：
  - 每列：`PHASE k`、区间 `t_{k−1}→t_k`、橙色 `G_k / expert / init ← teacher / LoRA r=64`、红色 `F_1…F_k / trainable`、灰色 `G_1…G_{k−1} / FROZEN`、绿色 `1 recorded step / phase`。
  - 每列上方：教师 `T` 的蓝色冻结条，虚线指向各 phase；fake 卡下标 `init ← teacher, not previous phase`。
- 下方三块控制条：
  1. `5 × F : 1 × G` 节拍器：五个红格 F，一个橙格 G；fake lr 4e-7，G lr 5e-5，AdamW β1=0。
  2. 冻结/训练图例：T frozen；G<k frozen；G_k LoRA r=64；F_1…F_k full。无真实视频，prompts + teacher scores。
  3. 推理路由：4 个 step；2-phase `E1 E1 E2 E2`，4-phase `E1 E2 E3 E4`；`hard route by SNR / no learned gate`。
- 底部小字：Wan2.2 phase 2 两个 fake 都可训练；更早的 generator 冻结。64 GPUs · FSDP · context parallel · batch 64。

**口播**

> 训练是分阶段的。第 k 阶段：当前专家 G_k 从教师初始化，用 LoRA 训练；前面的 G 冻结；fake 也从教师重新初始化，不是从上一个 phase 的 fake 接着来。  
> 一般描述里，第 k 阶段有 k 个可训练的 fake。Wan2.2 的 phase 2 就是高噪声和低噪声两个 fake 都可训练，同时 phase 1 的 generator 冻结。  
> 每 5 次 fake 更新，才做 1 次 generator 更新。生成器用 LoRA（低秩适配器）rank 64，fake 是全参数，64 张 GPU、FSDP（分片数据并行）。  
> 推理时按 SNR 顺序拼专家：主结果 4 步 2 phase，前两步高噪声专家，后两步低噪声专家；4-phase 消融才是一步一个专家。按时间硬路由，不是学出来的 gate。

**屏幕字**

- 先生成，再冻结；每段重新校准 fake。
- 5 F : 1 G
- hard route by SNR / no learned gate
- MAIN: 4 steps / 2 phases

---

## 07 证据（105.349–128 s / 3161–3839）

**目的：** 用论文自己的数字说明“更近基座、也更会动”，同时保留相对指标和 Qwen 的限制。

### 07A 主视频结果（105.349–116 s）

**画面**

- 左：两个大数字 `47.24`（FID-to-base）与 `700.9`（FVD-to-base）；下方 dumbbell：DMD2 55.70 → 47.24；763.1 → 700.9。
- 右：OF（平均光流幅度）/ DD（VBench 动态程度）条形图；越高运动越强：
  - OF：base 10.26，DMD2 3.23，Phased 9.30；
  - DD：base 79.55%，DMD2 65.45%，Phased 82.27%。
- 底部设置条：`Wan2.2-T2V-A14B · 4 NFE · CFG 1 · 220 prompts · seed 42 · base 40 steps CFG 4`。
- 红框：FID-to-base / FVD-to-base 是与基座输出的距离，不是常规数据集 FID/FVD；不可与 DMD 的 COCO FID 或 MeanFlow 的 ImageNet FID 比较。

**口播**

> 主结果是 Wan2.2 文生视频，4 步、CFG 1，220 个 prompt；基座 40 步、CFG 4。  
> 相对基座的 FID 从 DMD2 的 55.70 降到 47.24，FVD 从 763.1 降到 700.9。  
> 运动指标也回来了：OF 从 3.23 到 9.30，接近基座的 10.26；动态度从 65.45% 到 82.27%。  
> 但请看清标签：这是 FID-to-base、FVD-to-base，不是对真实数据集的常规 FID。不能拿它和 DMD 的 COCO FID 或 MeanFlow 的 ImageNet FID 横着比。

### 07B I2V 与 4-phase（116–120 s）

**画面**

- 左：I2V 4 NFE：DMD2 `18.45 / 370.0` → Phased `17.47 / 334.7`。
- 右：4-phase 消融 `45.40 / 578.2`；黄框“比 2-phase 更好，但更复杂；不是主结果”。

**口播**

> 图生视频同样是 4 步：FID-to-base 从 18.45 到 17.47，FVD 从 370 到 334.7。  
> 论文还给了 4-phase 消融：45.40 / 578.2，比 2-phase 更好。但专家更多、系统更复杂，主表仍然是 2-phase。

### 07C 图像多样性 + 负面结果（120–128 s）

**画面**

- 表格：Wan2.1、Wan2.2、Qwen-Image；DMD2 vs Phased 的 DINOv3 / LPIPS。DINOv3 余弦相似度越低越分散，LPIPS 距离越高越分散。
- Wan2.1：0.826/0.521 → 0.782/0.544；Wan2.2：0.828/0.447 → 0.768/0.481。
- Qwen：0.941/0.309 → 0.958/0.322；Qwen 行红框；DINOv3 更差，LPIPS 略好；标 “paper: marginal”。
- 底部：Base 参考；`NO STANDARD IMAGE FID IS REPORTED. DO NOT BORROW DMD'S COCO FID OR MEANFLOW'S IMAGENET FID.`
- 红色印章 `NOT A CLEAN SWEEP`。

**口播**

> 图像这边，论文没有报标准 FID，只报了多样性。21 个 prompt、每个 8 个 seed，4 步、CFG 1。  
> Wan2.1 和 Wan2.2 上，Phased 的 DINOv3 相似度更低、LPIPS 距离更大，多样性更接近基座。  
> 但 Qwen-Image 上，DINOv3 是 0.958，比 DMD2 的 0.941 更差；只有 LPIPS 略好。论文自己说这是 marginal。  
> 所以这不是全面胜出；论文也没有标准图像 FID，不能借别的论文的数字。

---

## 08 综合（128–145.2 s / 3840–4355）

**目的：** 把“时间作为容量资源”收束成一句话；列代价；把评论家误差留给 D-04。

**画面**

- 左侧：最终状态 toy（双岛 + 细节 + 运动）；下方两条带：一个专家包四段 vs 四个专家各一段。
- 右侧：家族时间线 `D-01 DMD → D-02 Decoupled DMD → D-03 Phased → D-04 PDMD`，Phased 高亮绿色。
- 一句话：“Phased DMD 按 SNR 分工：每个专家只在一个段里做分布匹配。”
- 代价四格：阶段数/边界、专家开销、训练复杂度、证据边界。
- 交接：红色评论家箭头与蓝色教师箭头错开，标 `e`；“分段缓解了容量瓶颈，也让每段只记一个梯度步；但主结果仍用 SGTS，F_k 仍会错。”
- 底部 NEXT：D-04 把错误方向投影掉。

**口播**

> 这篇改的是：时间也可以当容量用。它按 SNR 分工，让每个专家只背一小段责任。  
> 代价也要说清楚：阶段数和边界是新的超参数；专家带来显存和部署开销；多阶段串行训练更复杂；证据还主要集中在 Wan/Qwen 的视频和多样性上，没有标准图像 FID。  
> 它也没有解决评论家的误差。F_k 还是会错，误差会顺着更新累积。  
> 下一集不增加专家，而是把更新里错误的方向投影掉。

**屏幕字**

- 时间也是容量：把责任切开，不靠一个学生硬扛。
- 代价：阶段数 / 专家 / 串行训练 / 证据边界
- 下一集：D-04 把错误方向投影掉

---

## 09 引用（145.2–150 s / 4356–4499）

**画面**

- 论文全名（两行）：
  `Phased DMD: Few-step Distribution Matching Distillation via Score Matching within Subintervals`
- 作者（两行）：
  `Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, Lei Yang`
- `SenseTime Research · Beihang University`
- `CVPR 2026 · pp. 41667–41676`
- `arXiv:2510.27684`
- `x-niper.github.io/projects/Phased-DMD`
- `ModelTC/Wan2.2-Lightning · inference LoRAs only`
- 红色说明：Numbers from arXiv v3. FID-to-base / FVD-to-base are relative to the base model, not standard dataset FID/FVD.
- 红色印章：`SCHEMATIC / NOT PAPER FIGURES`
- 底部：`D-03 · 2′30″` / `PAGE 09 / 09`

**口播**

> Phased DMD：把 SNR 切成子区间，每段一个专家，并在子区间内正确做分数匹配。  
> CVPR 2026。数字来自 arXiv v3；注意 FID/FVD 是相对基座，不是常规 FID。所有示意图都是重绘，不是论文原图。

---

## 数字账本（口播与画面必须一致）

**视频主表，Wan2.2，4 NFE，220 prompts，CFG 1；base 40 steps，CFG 4。**

| 任务 | 方法 | OF ↑ | DD ↑ | FID-to-base ↓ | FVD-to-base ↓ |
|---|---|---:|---:|---:|---:|
| T2V | Base | 10.26 | 79.55% | 0.0* | 0.0* |
| T2V | DMD2 | 3.23 | 65.45% | 55.70 | 763.1 |
| T2V | Phased 4-step / 2-phase | 9.30 | 82.27% | 47.24 | 700.9 |
| I2V | Base | 9.32 | 82.27% | 0.0* | 0.0* |
| I2V | DMD2 | 7.87 | 80.00% | 18.45 | 370.0 |
| I2V | Phased 4-step / 2-phase | 9.84 | 83.64% | 17.47 | 334.7 |

\*Base 行与自身比较，0 不是质量成绩；片中不显示为“FID 0”。

**4-phase 消融，Wan2.2 T2V：** OF 9.43，DD 83.18%，FID-to-base 45.40，FVD-to-base 578.2。更好，但更复杂；不是主结果。

**图像多样性，21 prompts × 8 seeds，4 steps，CFG 1；DINOv3 ↓ / LPIPS ↑。**

| Base model | Base | DMD2 | Phased |
|---|---|---|---|
| Wan2.1-T2V-14B | 0.708 / 0.607 | 0.826 / 0.521 | 0.782 / 0.544 |
| Wan2.2-T2V-A14B | 0.732 / 0.531 | 0.828 / 0.447 | 0.768 / 0.481 |
| Qwen-Image-20B | 0.907 / 0.483 | 0.941 / 0.309 | 0.958 / 0.322 |

Qwen 上 DINOv3 0.958 比 DMD2 的 0.941 更差；LPIPS 0.322 比 0.309 略好；论文称 marginal。

---

## 不能说的话

- 不能说 Phased DMD 有标准图像 FID；论文没有报。
- 不能把 FID-to-base / FVD-to-base 和 DMD 的 COCO FID、MeanFlow 的 ImageNet FID 直接比较。
- 不能说它全面超过 40 步基座；论文自己的自动 VBench 讨论是 mixed。
- 不能说 4-phase 是主结果；主表是 4-step / 2-phase。
- 不能说训练代码已发布；ModelTC 发布的是 4 步推理 LoRA 和 ComfyUI workflow。
- 不能说主结果“完全没有梯度截断”；2-phase 仍用 SGTS。
- 不能把 Qwen 的多样性说成全面胜出；DINOv3 更差。

---

## 制作备注

- 公式已在 KaTeX 中 parse 检查；渲染时仍需在 1080p 检查 Eq. 2 的宽度，必要时把 `InkFormula` 的 size 从 22 降到 20。
- 1-D inset 是全片最小的字（7.5–9 px mono）；手机端要检查可读性。
- 所有示意图标 `schematic`；不得使用论文原图。
- 音频由 `InkShell` 统一处理；本集不 import `Audio`。
- 章节边界连续；场景首帧分别是 0 / 304 / 690 / 1290 / 1800 / 2610 / 3161 / 3840 / 4356。
