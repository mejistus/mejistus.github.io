# D-04 · PDMD / 把错误方向投影掉

**论文：** PDMD: Projected Distribution Matching Distillation for Video Diffusion Models  
**作者：** Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang, Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian  
**状态：** arXiv preprint；ICLR 2027 submission，under review，**not accepted**。  
**成片：** 1920×1080，30 fps，4500 frames，150.000 s。  
**源：** arXiv v1 2026-09-28；事实核对以 `../fact-sheet.md` §7 为准。除特别标注外，全部数字为论文自报。

> **术语：** DMD = Distribution Matching Distillation；NFE = network forward evaluation；critic = 在线学习学生分布的分数模型；endpoint = 一个噪声查询上的一步去噪 `x0` 估计。
>
> 视觉说明：两岛、粒子、端点残差与投影都是**示意**，不是论文原图或模型输出。`P` 是系列共享的探针粒子；`S` 是学生端点，`C` 是评论家端点。共享玩具的 `sigma=0.35` 是本系列参数；论文 2-D 滞后评论家测试本身使用 `sigma=0.2`。片中的“训练检查点帧”是程序绘制的示意帧，不是视频模型结果。

---

## 01 / Cold open · 0.000–10.124 s

**画面。** 同一张暖纸上的四个视频缩略帧，训练步数 1.5k → 3k → 5k → 7.5k。颜色逐步过饱和，细纹变成高频红/黄噪点，但两个绿色岛的构图和探针 P 始终不变。右侧出现一个小的分数罗盘：蓝色 teacher score，朱红 critic score，评论家落后半拍。所有帧标 `SCHEMATIC / NOT MODEL OUTPUT`。

**屏幕字。** `训练越久，颜色越艳。` / `DMD · 4-NFE VIDEO ROLLOUT / SCHEMATIC`。

**口播。**
> 训练越往后，颜色越艳，细纹越来越脏。不是学生突然没容量了；是评论家一直把错误方向塞进更新。

**要点。**
- 先给失败现象，不提论文标题、摘要、方法名。
- 失败要像“同一段视频慢慢变坏”，不是随机噪点蒙太奇。
- 旁注：画面是论文报告症状的示意，不是实际模型输出。

---

## 02 / Title · 10.124–23.000 s

**画面。** `PDMD` 以 Instrument Serif 斜体落版；中文标题 `把错误方向投影掉。`。右侧一张只含 `S`、`C`、`r`、`d`、`d⊥` 的几何草图，先画残差，再把更新拆成平行与垂直两段。标题下方是一句话论点和“去掉哪个方向？”的问题。

**屏幕字。**  
`Projected Distribution Matching Distillation for Video Diffusion Models`  
`评论家会错。用 DMD 已经算出的端点残差，把更新里平行于错误的分量去掉；不新增损失、网络、数据或阶段。`  
红框状态：`ICLR 2027 SUBMISSION · UNDER REVIEW · NOT ACCEPTED`

**口播。**
> 这是 PDMD。它不改损失，不加网络，只把更新里的一个方向投影掉。问题是：去掉哪个方向？

**要点。** 状态必须写明 under review，不能说 accepted。标题落点对齐 10.124 s 的音乐第一 drop。

---

## 03 / Toy · 23.000–43.000 s

**画面。** 回到同一张双岛纸。探针 P 仍在原点，虚线 Y 形路径不动。左侧是两个岛和橙色学生粒子；一个查询上，橙色学生端点 `S` 与朱红评论家端点 `C` 分开，画出红色 `r`。现有更新 `d` 为墨色箭头；随后出现虚线平行四边形：沿 `r` 的红色分量标 `remove`，垂直的绿色分量标 `keep`。红色平行段淡出。右侧同一组训练检查点先过饱和，再在应用投影后去饱和、去噪；右下两个小图对比 DMD 锁在一个岛与 PDMD 恢复两个岛。

**屏幕字。**  
`r：评论家端点 − 学生端点`  
`UPDATE d → 平行 r 段（删）+ 垂直 r 段（留）`（文字标注，不是公式）  
`DMD 14/20 seeds` / `PDMD 3/20 seeds`（论文 2-D 测试，20 seeds，student lr 2e-3）  
`SCHEMATIC / TOY PARAMETERS ARE OURS`

**口播。**
> 还是两个岛。评论家落后，学生端点 S 和评论家端点 C 不重合。C 减 S 是 r；它指向评论家在这个查询上多出来的落点。现有更新 d 里有一部分沿着 r，另一部分垂直于 r。先在心里把 d 拆开。投影只删平行段，保留垂直段。于是那段视频不再一路过饱和，两个岛也重新都有橙色粒子。

**要点。**
- 先看几何，不写公式。
- 这里只展示“评论家落后 → 残差 → 平行分量被删”的直觉。
- `14/20 → 3/20` 是论文的 2-D 滞后评论家测试；不要把它说成视频 seed 统计。
- 探针 P、两个岛、颜色语义保持不变。

---

## 04 / Re-motivate · 43.000–60.000 s

**画面。** 左侧大公式 `d = s_critic − s_teacher`，下方分数罗盘。中间一根“误差累积”柱状图：每一步更新里都有一块同向的红色残差，宽度逐级增加。右侧 4 个示意检查点继续变脏。底部对比两条工程路线：

- DMD2 路线：更频繁的评论家更新 + GAN，代价是更多计算与一个额外目标；
- PDMD：复用 DMD 已经算出的两个端点，只减掉一个方向；`NO EXTRA FORWARD`，`ONE-LINE CHANGE`。

**屏幕字。** `错误不是一次性的。它会被反复加进去。` / `不改步长，改方向。`

**口播。**
> DMD 每次更新都拿 critic 与 teacher 的分数差。critic 在线训练，不完美，误差会进入 d。视频一次更新覆盖整段潜变量，错误在帧间同向，反复更新就滚成过饱和和噪点。以前的办法是把评论家练得更勤、加 GAN；这篇问：能不能用 DMD 已经算出来的东西，直接把误差方向减掉？

**要点。**
- 不是“DMD 的步长太大”；问题是更新方向里有系统偏向。
- 视频维度的解释标 `conceptual schematic`，别把帧间相关说成已证明的定理。
- 不要把 DMD2 做成稻草人；它是增加评论家训练/GAN 的另一条工程取舍。

---

## 05 / Method I · 60.000–87.000 s

**画面。** 左侧共享玩具上标出一个查询；右侧步骤依次出现。每出现一个公式，左侧几何就多一层：学生端点 S → 评论家端点 C → `r` → `d` 的平行/垂直拆分 → 去掉平行段。最后出现残差估计误差的期望式与 caveat。

**屏幕公式。** 全部按论文/事实表 §7.5：

1. `x_t = α_t x_0^s + σ_t ε`，`x_0^s = G_θ(z,c)`。
2. `d = s_critic(x_t,t,c) − s_teacher(x_t,t,c)`。
3. `x_0^c = (x_t + σ_t^2 s_critic(x_t,t,c)) / α_t`，`r = x_0^c − x_0^s`。
4. `d⊥ = P_r^⊥ d = d − (⟨d,r⟩ / ‖r‖²) r`。
5. 固定 `q = (x_t,t,c)`：`c*(q)=E[S|q]`，`e=x_0^c−c*`，`R=x_0^c−S=e−ξ`，`E[ξ|q]=0`，所以 `E[R|q]=e`。

**口播。**
> 学生先出 x0s，重加噪得到 xt。教师和评论家各给一个分数，d 就是两者之差。关键在同一查询：评论家分数还能换算出 x0c，和 x0s 的差就是 r。固定 q 时，学生端点围绕条件均值 c* 抖；r 的期望是 critic 端点相对 c* 的误差 e。所以 r 是误差方向的一次采样估计，不是精确误差。把 d 投影到 r 的正交补：d_perp = d − ⟨d,r⟩/‖r‖² r。平行的误差分量被删，垂直线索留下。若 r = 0，保持原更新。

**要点。**
- `x_0^c` 用的是同一个 critic forward pass，没有额外网络。
- 投影不是“把误差完全消掉”。caveat 必须在屏幕上：视频里中位删掉 **12%** 的更新范数；论文 2-D 设置里是 **42%**。残差若被学生方差主导，也会删掉有用信号。
- 透明注：论文把 `d` 当作 endpoint-space descent signal 使用；这里的几何是示意。

---

## 06 / Method II · 87.000–105.349 s

**画面。** 左侧是现有 DMD 训练步的伪代码，关键一行黄色高亮：`d = d − (dot(d,r) / (dot(r,r)+eps)) * r`。右侧列出 teacher（frozen）、student（trainable）、critic（trainable，DSM on detached samples）。下方五个绿色 `＋0`：no new loss / network / forward / data / stage。底部写 Wan2.1 full-param、H3 rank-128 LoRA（attention projections + FF）；投影 training-only，推理 4 NFE。

**屏幕字。** `ONE LINE / NO NEW OBJECT` / `PROJECTION OFF AT INFERENCE`

**口播。**
> 管线不变。教师冻结，学生和评论家照常训练；最后一个 critic 前向同时给出分数和 x0c，没有额外网络评估。代码只改一行 d 的赋值。没有新损失、网络、数据或阶段。Wan2.1 学生全参数；H3 在 attention projections 和 FF 上加 rank-128 LoRA。投影只在训练里；推理还是 4 NFE。

**要点。**
- 明确 frozen/trainable、data、loss、stages、loop。
- 推理时不做投影。
- 4 NFE，不是一步。

---

## 07 / Evidence · 105.349–128.000 s

**画面。** 系列音乐的第二 drop（105.349 s）落在大数字上。左：Wan2.1 `83.73`。中：MiniMax-H3 `83.17` 与六项音频值。右：人类偏好红框 `+37.0 pp` 总体 / `+35.4 pp` 视觉质量；“NOT A CLEAN WIN”印章。底部：2-D 塌缩计数与 energy distance，以及单步质量限制。

**屏幕数字。**
- Wan2.1-T2V-1.3B，4 NFE，944 AnyFlow-augmented VBench prompts，480p，five seeds：  
  **VBench total 83.73**；DMD† `82.70`；`+1.03`；50×2-step teacher `83.06`（100 NFE）。
- MiniMax-H3-33B，4 NFE，387 VideoGen-Eval prompts，544p，mixed aspect ratio，seed 42：  
  **video total 83.17**；DMD† `82.76`；`+0.41`；50-step teacher `82.41`。
- 音频（4-NFE 方法中六项全最佳）：PQ `6.530`，CE `4.062`，CU `6.180`，IS `4.98`，IB `0.195`，DeSync `0.802 ↓`。
- 2-D lagging-critic test（20 seeds，student lr `2e-3`）：collapse `14/20 → 3/20`。
- 另一个 2-D 验证，八高斯环（`sigma_mode=0.12`，exact teacher score）：energy `0.0273 → 0.0080`；on-mode `0.838 → 0.903`。
- 人类研究：50-step H3 teacher 仍被偏好，总体 **+37.0 pp**，视觉质量 **+35.4 pp**。

**口播。**
> Wan2.1 4 NFE，VBench total 83.73，比同协议 DMD† 82.70 高 1.03；50×2 步教师是 83.06。H3 4 NFE video total 83.17，比 DMD† 82.76 高 0.41；六项音频指标在 4-NFE 方法里全为最佳。但自动总分不是全部：人类研究里，50 步 H3 教师总体仍领先 37.0 个百分点，视觉质量领先 35.4 个百分点。所以不是干净的胜利。二维滞后评论家测试也支持：collapse 从 14/20 到 3/20；另一个八高斯环测试里 energy 从 0.0273 到 0.0080。

**要点。**
- 自动 VBench total 高于多步教师，但人眼偏好相反；两个都留在屏幕上。
- 音频的“六项全最佳”限定在 4-NFE 方法内；50-step teacher 是不同采样预算。
- `†` 表示作者重训的基线。
- 4 NFE，不是一步；1-NFE 质量仍有限，2-NFE 仍有油画感、过饱和、音频退化。
- Wan2.1 代码不在已发布仓库；H3 代码/权重已列出。
- 状态：arXiv preprint；ICLR 2027 submission；under review；not accepted。

---

## 08 / Synthesis · 128.000–145.200 s

**画面。** 回到完整双岛纸。橙色粒子覆盖两个岛，探针 P 的虚线路径仍在，红色误差箭头变短。右侧三栏：`CHANGED` / `UNCHANGED` / `STILL OPEN`。下方系列轨道高亮 D-04；教师与评论家被划掉，下一集 D-05 的问题出现。

**屏幕字。** `清理更新，不清理采样器。` / `NO TEACHER. NO CRITIC.` / `下一集：一定要有教师和评论家吗？`

**口播。**
> PDMD 清理的是更新，不是采样器；它让 DMD 家族的视频训练更稳，但没有解决单步质量，也没抹平人眼差距。下一集：把教师和评论家拿掉，还能一步吗？

**要点。**
- 投影是训练时的方向过滤器，不是新的采样器。
- 与 Phased DMD 正交：一个加容量，一个清理给定容量下的更新。
- 不夸大普适性；论文的理论保证依赖高维集中与弱对齐假设。

---

## 09 / Citation · 145.200–150.000 s

**画面。** 完整引用卡：标题、12 位作者、ByteDance / UCSD、`arXiv:2609.35768`、`ICLR 2027 submission (under review; not accepted)`、官方链接、`schematic diagrams; not paper figures`。内容在整段 4.8 s 内保持可读。

**屏幕字。**  
`PDMD: Projected Distribution Matching Distillation for Video Diffusion Models`  
`Zimo Wang, Junkun Yuan, Angtian Wang, Haotian Yang, Canyu Zhang, Siyuan Yuan, Xingchang Huang, Bo Liu, Yizhi Wang, Yiding Yang, Chongyang Ma, Gordon Guocheng Qian`  
`arXiv:2609.35768 · ICLR 2027 submission (under review; not accepted)`  
`https://arxiv.org/abs/2609.35768` · `https://pdmd2026.github.io/` · `https://github.com/ZeamoxWang/pdmd`

**口播。**
> arXiv 2609.35768，ICLR 2027 submission，under review，not accepted；链接和示意图声明在屏幕上。

---

## 交付核对

- 4500 帧；0–4500 无空段。
- 章节起点：0、10.124、23、43、60、87、105.349、128、145.2 s。
- 论文状态：under review / not accepted（标题、证据、引用卡）。
- 关键 caveat：自动指标超过多步教师，但人类偏好落后 37.0 / 35.4 个百分点；4 NFE 而非 1 NFE；投影也会删掉部分有用信号。
- 所有示意图标 `SCHEMATIC`；玩具参数不是论文实验。
