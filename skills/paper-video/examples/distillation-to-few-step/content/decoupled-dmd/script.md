# D-02 谁在真正做蒸馏 · 150 s script

**Paper:** Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield  
**Authors:** Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin, Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi  
**Venue:** ICLR 2026 Poster · arXiv:2511.22677  
**Format:** 1920×1080, 30 fps, 4500 frames, 150.000 s. Chinese argument, English technical labels.  
**Naming:** This is not DMD2. DMD2 is Tianwei Yin et al., 2024, arXiv:2405.14867, NeurIPS 2024.  
**Visual:** Ink & Paper (the series' light-paper visual system), the series' two-island universe, schematic diagrams only. No paper figures, no scraped assets.  
**Terms:** DMD = distribution matching distillation; CFG = classifier-free guidance; CA = CFG augmentation; DM = distribution matching; NFE = network forward evaluations; re-noising schedule = which noise level `τ` is used to re-noise a generated sample before scoring; τ = noise level, 0 noise and 1 clean (paper convention).  
**Models:** score = `∇x log p(x)`; teacher = frozen pretrained score model; fake model = online score model trained on generated samples; Gθ = the few-step generator; SDXL = Stable Diffusion XL; GAN = generative adversarial network.  
**Metrics:** FID is lower-is-better; CLIP-S, ImageReward, HPS, and DPG are higher-is-better; DPG = DPG-Bench overall score; HPS = HPS V2.1/V3 overall score; `sg` = stop-gradient.

---

## Timing

| Beat | Time | Frames | Scene |
|---|---:|---:|---|
| 01 Cold open | 0–10.124 | 0–304 | One switch, then collapse |
| 02 Title | 10.124–23 | 304–690 | Name, thesis, naming note |
| 03 Toy | 23–43 | 690–1290 | Spear, shield, two clocks |
| 04 Re-motivate | 43–60 | 1290–1800 | Theory vs practice asymmetry |
| 05 Method I | 60–87 | 1800–2610 | CFG score → decomposition |
| 06 Method II | 87–105.349 | 2610–3161 | Two schedules and the loop |
| 07 Evidence | 105.349–128 | 3161–3840 | SDXL 4 NFE, Lumina, caveats |
| 08 Synthesis | 128–145 | 3840–4356 | What changed, what is open |
| 09 Citation | 145.2–150 | 4356–4500 | Paper card and disclaimer |

**Second drop:** 105.349 s, exactly the evidence chapter.

---

## 01 Cold open · 0–10.124 s

**On screen:** The series' two-island sheet. Orange student particles sit on both green islands. Left column: “把 CFG 关掉，少步就垮了。” A physical switch reads `CFG AUGMENTATION`, with `OFF · α=1` and `ON · α=5` (toy value only). Toy caption: schematic, didactic particle simulation, not a paper figure.

**0.0–3.1 s**
- VO: 还是这张双岛纸。橙色学生已经站上两个岛。
- Visual: headline inks in; switch is ON; particles breathe at A/B.

**3.1–6.7 s**
- VO: 同一个 DMD，只改一个开关：把教师分数里的 CFG 关掉。学生停在中间，两个岛都没有被解开。
- Visual: switch slides to OFF; particles migrate to a center blob; red dashed ellipse, red speckles, “no conversion”.

**6.7–10.124 s**
- VO: 可在论文的推导里，CFG 这一项本来就不该出现。这就是矛盾。
- Visual: red stamp `STALLED / NO CONVERSION`; underline “推导里不应该出现”.
- No paper title, no author list, no abstract language in this beat.

---

## 02 Title · 10.124–23 s

**On screen:** `Decoupled DMD` in Instrument Serif italic, large. Chinese title “谁在真正做蒸馏”. Thesis: “CFG 项是少步转换的引擎；分布匹配是稳定器。” Question: “哪一项在真正把多步变少步？” ICLR 2026 poster stamp. Right: spear + shield emblem over faint islands.

**VO:** 这篇论文叫 Decoupled DMD。它说，DMD 里有两个人：CFG 增强负责跳，分布匹配负责稳。问题是：哪一个才是引擎？

**Naming note (on screen, bottom):**
- `NAMING NOTE / 这篇不是 DMD2。`
- `DMD2 = Tianwei Yin et al. · 2024 · arXiv:2405.14867 · NeurIPS 2024`
- `THIS PAPER = Dongyang Liu et al. · 2025 · arXiv:2511.22677 · ICLR 2026 Poster`

**VO (naming):** 先排除一个常见混淆：这不是 DMD2。DMD2 是 2024 年另一组作者的另一篇论文；这一篇是 2025 年的 arXiv，ICLR 2026 poster。

**Small hint:** `TOY → 梯度分解 → 两个时钟 → SDXL 4 NFE`.

---

## 03 Toy · 23–43 s

**On screen:** Full two-island sheet. Red spear with arrowhead and diamond; blue dashed shield with a scanning line. Mode chips: `01 / CA ONLY`, `02 / DM ONLY`, `03 / CA + DM`. Right rail: one-line readings, schematic quality gauge, two clocks. Caption: each mode is a separate didactic run.

**23–29 s / CA ONLY**
- VO: 先只开长矛。两个岛都到了，红色高频噪点也来了。训练更久，粒子塌向一个岛。
- Visual: particles jump to A/B; red speckles rise; then collapse toward A; quality gauge drops; “mode collapse”.

**29–35 s / DM ONLY**
- VO: 只开盾牌。训练很稳，没有红色噪点；但转换很弱，粒子走不到清晰端点。
- Visual: reset to prior; slow movement to 36% of the way; no artifacts; shield scans; both islands stay broad.

**35–41 s / CA + DM**
- VO: 两个一起：长矛负责跳，盾牌负责擦。两个岛都到，边缘干净。
- Visual: continuous from the DM state; spear and shield both on; particles reach A/B; artifacts vanish; green stamp `CLEAN EDGES / BOTH ISLANDS`.

**41–43 s / two clocks**
- VO: 但前提是：它们不能看同一个时钟。
- Visual: two clock strips appear: red `ENGINE / τ_CA ~ U(t,1)`, blue `SHIELD / τ_DM ~ U(0,1)`; mono note `τ=0 noise → τ=1 clean`.

---

## 04 Re-motivate · 43–60 s

**On screen:** Two paper cards. Left, blue: theory gradient with `s_real_cond − s_fake_cond`. Right, red: practice gradient with `s_real_cfg − s_fake_cond`, plus the CFG definition. A large red `?` between them. Bottom-left: force diagram on the toy (blue DM arrow, red CA arrow toward a conditional diamond). Bottom-middle: three observations. Bottom-right: naming note.

**43–47 s / theory**
- VO: 理论上，DMD 匹配的是条件教师与假模型两个分布。
- On screen: `∇L = E[−(s_real_cond − s_fake_cond) ∂G/∂θ]`.

**47–52 s / practice**
- VO: 代码里，教师那侧实际用的是 CFG 分数：条件分 + α 倍的条件减无条件。假模型没有 CFG。
- On screen: `s_real_cfg = s_real_uncond + α(s_real_cond − s_real_uncond)`, `α > 1`.

**52–57 s / the asymmetry**
- VO: 教师有 CFG，假模型没有。这个不对称，会在学生更新里多出一项。
- Visual: red `?`; force diagram arrows; three rows:
  1. 教师侧：条件分 + 无条件分，做 CFG。
  2. 假模型侧：只看条件分，没有 CFG。
  3. 学生更新：于是多出一个 (α−1) 方向。

**57–60 s / naming again**
- VO: 再说一次：DMD2 不是这一篇。DMD2 是 Tianwei Yin 等人 2024 年的论文；这一篇是 Dongyang Liu 等人的 Decoupled DMD。
- On screen: compact naming note with both arXiv IDs.

---

## 05 Method I · 60–87 s

**On screen:** Headline “一个梯度，两项工作”. Top-left: practical CFG score. Top-right: one algebra line. Middle: full decomposition with blue DM underbrace and red CA underbrace. Bottom-left: two-term legend. Bottom-right: force diagram. Bottom: stamp `IDENTITY / NOT A NEW LOSS`.

**60–67 s / practical score**
- VO: 先把教师分数写成 CFG 形式。条件方向被放大 α 倍；α 大于 1。
- Equation (DDMD-4):
  `s_real_cfg = s_real_uncond + α(s_real_cond − s_real_uncond)`.
- Symbol legend: `s_real_cond` 条件教师 · `s_real_uncond` 无条件教师 · `s_fake_cond` 假模型.

**67–74 s / one algebra line**
- VO: 把它代进 DMD 的更新，只用一行代数，就能拆开。
- Equation:
  `s_real_cfg − s_fake_cond = (s_real_cond − s_fake_cond) + (α−1)(s_real_cond − s_real_uncond)`.
- Highlight `α−1` red; “α=1 时这一项消失”.

**74–83 s / decomposition**
- VO: 第一项是分布匹配，也就是盾牌；第二项是 CFG 增强，也就是长矛。α−1 是长矛的油门。
- Equation (DDMD-5) with underbraces:
  `∇L_DMD = E[−((s_real_cond − s_fake_cond) + (α−1)(s_real_cond − s_real_uncond)) ∂G/∂θ]`.
- Blue label `Δ_real-fake (DM)`; red label `Δ_real_cfg (CA)`.

**83–87 s / roles and the identity**
- VO: 这是恒等变形，不是新损失。论文的实验里，少步转换主要靠 CA；DM 负责不崩。
- On screen: `DM = distribution matching / shield`; `CA = CFG augmentation / spear`; stamp `IDENTITY / NOT A NEW LOSS`.

---

## 06 Method II · 87–105.349 s

**On screen:** Headline “引擎看未解决，盾牌看全局”. Top: three exact equations for `Δ_DM`, `Δ_CA`, compact gradient. Bottom-left: three clock strips (engine, shield, coupled/shared). Bottom-middle: eight-line training loop. Bottom-right: one-sample/two-re-noisings diagram. Chips: `DM`, `mean–var KL`, `GAN discriminator`.

**87–93 s / decoupled deltas**
- VO: 解耦发生在哪里？两项各抽一个加噪时钟。盾牌在完整噪声范围里抽；引擎只在当前步之后、还没解决的那段里抽。
- Equations (DDMD-6):
  `Δ_DM = s_real_cond(x_τDM) − s_fake_cond(x_τDM)`,
  `Δ_CA = (α−1)(s_real_cond(x_τCA) − s_real_uncond(x_τCA))`,
  `∇L_d-DMD = E[−(Δ_DM + Δ_CA) ∂G/∂θ]`.
- `τ_CA ~ U(t,1)`, `τ_DM ~ U(0,1)`.

**93–99 s / two clocks**
- VO: 红色是引擎时钟：只从当前步 t 走到干净端。蓝色是盾牌时钟：从噪声端走到干净端。
- Visual: brackets draw; mono note `PAPER CONVENTION: τ=0 NOISE · τ=1 CLEAN`.

**99–102 s / same clock**
- VO: 如果两项共用一个时钟，直觉上，引擎会在已经干净的区域浪费预算，盾牌也不再独享全局覆盖。论文的 Coupled-Shared 基线就是这一行。
- Visual: gray `COUPLED / ONE DRAW FOR BOTH` strip, red ×, red note.

**102–105.349 s / loop and substitutes**
- VO: 循环只有一条：教师冻结；学生和假模型训练；同一个生成样本加噪两次；教师分数不回传梯度。DM 也可以被 mean–var KL 或 GAN 判别器替代，但稳定性不同。
- Algorithm box:
  1. copy teacher → Gθ, s_fake; freeze teacher
  2. sample step t; build z_t if needed
  3. x = Gθ(z_t)
  4. τ_CA ~ U(t,1); τ_DM ~ U(0,1)
  5. re-noise x twice; scores detach
  6. Δ_total = Δ_DM + Δ_CA
  7. L_proxy = || x − sg(x + λΔ_total) ||²
  8. update Gθ; update s_fake
- Footer: frozen `s_real`; trainable `Gθ, s_fake`; `s_fake` can take multiple updates per G step; data in the core loop is online generated samples; the SDXL recipe adds real data + GAN.

---

## 07 Evidence · 105.349–128 s

**On screen:** Big FID pair `18.95 → 17.80`, labeled `DMD2 2024 → Decoupled`. Setting line `SDXL · 4 NFE · 10k COCO2014-val prompts`. Five-row table. Lumina four-bar ablation. Right rail: comparator identity, inherited recipe, attribution stamp, Z-Image, limits.

**105.349–110 s / FID landing**
- VO: 音乐第二次落下，主结果出现。4 NFE 的 SDXL，1 万条 COCO2014-val prompt：FID 从 DMD2 的 18.95 降到 Decoupled 的 17.80。
- Visual: big numbers stamp in; second drop.

**110–116 s / table and negative**
- VO: 四个指标更好：FID、CLIP-S、ImageReward、HPS V3。但 HPS V2.1 从 30.64 掉到 30.34。不是全赢。
- Table:
  | Metric | DMD2 (comparator) | Decoupled (this paper) |
  |---|---|---:|
  | FID ↓ | 18.95 | **17.80** |
  | CLIP-S ↑ | 33.14 | **33.62** |
  | ImageReward ↑ | 71.01 | **78.61** |
  | HPS V2.1 ↑ | **30.64** | 30.34 |
  | HPS V3 ↑ | 9.64 | **9.79** |

**116–121 s / Lumina ablation**
- VO: 机制证据在 Lumina 的 4 步消融。只解耦、不改范围，DPG 83.77，和耦合基线 83.90 基本持平。收益来自限制引擎、同时让盾牌保持全局：85.85。
- Visual: four bars ① 83.90, ② 83.77, ③ 85.64, ④ 85.85; HPS V2.1 30.61 / 30.69 / 31.71 / 32.29; highlight ④.

**121–124 s / attribution caveat**
- VO: 这张 SDXL 表沿用了 DMD2 的训练配方，包括它的 GAN loss 和真实数据；只改 re-noising schedule。所以收益不能全部归给这篇论文。
- Visual: red stamp `GAIN NOT SOLELY THIS PAPER`; setting note.

**124–128 s / Z-Image and limits**
- VO: Z-Image 采用它做 8 步模型，这是部署信号，不是受控 benchmark；也没有独立训练代码。用户研究只有 15 名标注者。
- Visual: green `Z-IMAGE / DEPLOYMENT SIGNAL` block; red `LIMITS ON THE CLAIM`.

---

## 08 Synthesis · 128–145 s

**On screen:** Clean two-island end state; probe P travels to island B; both clocks separated; three takeaways; open problems; D-03 handoff with a four-segment band.

**128–133 s / meaning**
- VO: 这篇论文改变的不是模型结构，而是因果理解：DMD 的 CFG 不是实现细节，它是少步转换的主发动机；分布匹配是盾牌。
- Visual: P lands on B; clean cloud; clocks.

**133–138 s / three takeaways**
- VO: CA 是引擎；DM 是稳定器；两个时钟必须分开。
- On screen:
  1. CA 不是实现细节。
  2. DM 不是主驱动。
  3. 两个时钟必须分开。

**138–142 s / open**
- VO: 但论文没有回答：为什么 CA 能转换？它只给假设。4 步之外的容量、视频、独立训练代码，也都还开着。
- Visual: `OPEN / STILL UNANSWERED`; no overclaim.

**142–145 s / handoff**
- VO: 下一个问题：如果 4 步还不够，容量从哪里来？D-03 把时间分段。
- Visual: `NEXT / D-03 把时间去分段`; 1/4–4/4 segment preview.

---

## 09 Citation · 145.2–150 s

**On screen (exact):**

```
Decoupled DMD: CFG Augmentation as the Spear, Distribution Matching as the Shield
Dongyang Liu, Peng Gao, David Liu, Ruoyi Du, Zhen Li, Qilong Wu, Xin Jin,
Sihan Cao, Shifeng Zhang, Hongsheng Li, Steven Hoi
ICLR 2026 Poster · arXiv:2511.22677
arxiv.org/abs/2511.22677 · openreview.net/forum?id=jBztvOiCKE
github.com/Tongyi-MAI/Z-Image
```

**Naming block:**

```
NAMING NOTE / 这篇不是 DMD2。
DMD2 = Tianwei Yin et al. · 2024 · arXiv:2405.14867 · NeurIPS 2024
THIS PAPER = Dongyang Liu et al. · 2025 · arXiv:2511.22677 · ICLR 2026 Poster
```

**Also on screen:** `Z-Image is an adoption/inference release; no standalone Decoupled-DMD training code.` `Schematic diagrams; not paper figures. Toy dynamics and particle parameters are illustrative, not paper experiments.`

**VO:** 论文、作者、ICLR 2026、arXiv 和 OpenReview 都在卡片上。最后再说一次：这不是 DMD2。示意图是解释用的，不是论文原图。

---

## Equation appendix (verified against fact-sheet §5)

**Practical CFG score (DDMD-4)**

```
s_real_cfg = s_real_uncond + α (s_real_cond − s_real_uncond),  α > 1
```

**Decomposition (DDMD-5)**

```
∇θ L_DMD = E[ −( (s_real_cond − s_fake_cond) + (α−1)(s_real_cond − s_real_uncond) ) ∂Gθ(z_t)/∂θ ]
```

The first bracket is Distribution Matching (`Δ_real-fake`, DM). The second is CFG Augmentation (`Δ_real_cfg`, CA). This is an algebraic identity, not a new estimator.

**Decoupled schedules (DDMD-6/7)**

```
Δ_DM = s_real_cond(x_τDM) − s_fake_cond(x_τDM)
Δ_CA = (α−1)( s_real_cond(x_τCA) − s_real_uncond(x_τCA) )
∇θ L_d-DMD = E[ −(Δ_DM + Δ_CA) ∂Gθ(z_t)/∂θ ]
τ_CA ~ U(t, 1),  τ_DM ~ U(0, 1)
```

**Convention:** paper uses `τ=0` pure noise, `τ=1` clean data. This is the opposite of MeanFlow's convention; the episode labels it explicitly.

**Proxy loss (DDMD-8):** `L_proxy = || Gθ(z_t) − sg(Gθ(z_t) + λΔ_total) ||²`, with `Δ_total = Δ_DM + Δ_CA`.

---

## Number appendix (paper-reported)

**SDXL, 4 NFE, 10k COCO2014-val prompts.** Decoupled follows DMD2's training configuration, including the GAN loss and real data; only the re-noising schedule changes.

| Method | FID ↓ | CLIP-S ↑ | ImageReward ↑ | HPS V2.1 ↑ | HPS V3 ↑ |
|---|---:|---:|---:|---:|---:|
| DMD2 | 18.95 | 33.14 | 71.01 | 30.64 | 9.64 |
| Decoupled | 17.80 | 33.62 | 78.61 | 30.34 | 9.79 |

**Lumina-Image-2.0, 4-step.** DPG overall / HPS V2.1 / HPS V3:

| Configuration | DPG | HPS V2.1 | HPS V3 |
|---|---:|---:|---:|
| ① Coupled-Shared (DMD baseline) | 83.90 | 30.61 | 10.34 |
| ② Decoupled-Full | 83.77 | 30.69 | 10.32 |
| ③ Decoupled-Constrained | 85.64 | 31.71 | 11.08 |
| ④ Decoupled-Hybrid | 85.85 | 32.29 | 11.59 |

**User study:** 15 annotators. Do not generalize the preference rate.  
**Z-Image:** 8-step model adoption; qualitative/deployment signal, not a controlled benchmark.

---

## Do-not-claim list

- Do not call this paper DMD2.
- Do not use DMD2's numbers as this paper's.
- Do not say DM is useless; the paper says it is an effective regularizer and CA alone collapses.
- Do not attribute the full SDXL gain to the schedule alone; the recipe includes DMD2's GAN loss and real data.
- Do not claim Z-Image's 8-step quality as an independently verified benchmark.
- Do not claim a clean sweep; HPS V2.1 is lower.
- Do not turn the 15-annotator study into a population-level claim.
- Do not claim arbitrary-step or video results; the main quantitative tables are 4-step.
- Do not claim the paper proves why CA converts; it leaves that open.

---

## Sources

- Paper: https://arxiv.org/abs/2511.22677 · https://arxiv.org/html/2511.22677
- OpenReview: https://openreview.net/forum?id=jBztvOiCKE
- Z-Image: https://github.com/Tongyi-MAI/Z-Image
- DMD2 (disambiguation only): https://arxiv.org/abs/2405.14867 · https://tianweiy.github.io/dmd2/
- DMD (previous episode): https://arxiv.org/abs/2311.18828 · https://tianweiy.github.io/dmd/

All numbers are paper-reported and not independently reproduced. Cross-paper FID comparisons are unsafe because datasets, resolutions, teachers, guidance, and evaluation code differ.
