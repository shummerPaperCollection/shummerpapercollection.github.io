---
id: sadl
short: SADL
title: SADL 精读：表示坍缩是一场供需失衡
kind: read
---
# SADL 精读：表示坍缩是一场供需失衡

**原文**：*SADL: On the Demand-Supply Geometry of Representation Collapse*，Junhan Sun、Yigui Feng、Mingzhe Liu、Haoyan Xu、Lei Ye、Ziqi Han、Hanru Bai、Yanzhao Zhang、Hao Zhao、Guofeng Zhang，2026 年 11 月，[arXiv 2611.21596](https://arxiv.org/abs/2611.21596)（本文依据第 2 版，共 49 页）。

::: warn 这一页不是译文
这篇论文以 arXiv 默认许可证发布，作者没有授权他人公开译文。所以这里是一份**精读**：由 Claude 用自己的话讲解，图和代码都是重新做的，数字注明了出处，仅供学习。要引用论文，请读[英文原文](https://arxiv.org/abs/2611.21596)。

它是一篇很新的预印本，整理本页时没有见到正式发表或他人独立复现的信息（也没有做系统检索）。请把结论当作“作者报告的结果”。
:::

::: summary 一句话
JEPA 类模型通常只检查**最后一层**的表示是否健康。这篇论文发现，最后一层看起来很好的时候，**前面的编码器可能早已坏掉**。SADL 比较“后面需要多少信息”和“前面实际提供了多少”，供不应求时才去修正编码器。
:::

## 1　背景：JEPA 的老毛病

[I-JEPA](ijepa.html) 和 [V-JEPA](vjepa.html) 让模型预测**特征**而不是像素。因为答案也由模型自己产生，它可以作弊：让所有输入都得到相同的特征，误差就是 0。这叫**表示坍缩**。

早期的办法是“缓慢更新的老师 + 停止梯度”，有效但说不清原因。近两年出现了另一条路线：去掉老师，直接加一个正则项，要求一批样本的表示**散开成指定的形状**，例如标准高斯分布。LeJEPA 提出的 SIGReg 就是这一类，LeWorldModel（LeWM）用它训练了能预测未来的世界模型。

这类模型通常有两段：

- **编码器**输出 $H$，这是真正要拿去用的表示。
- **投影器**是一个小网络，把 $H$ 变成 $Z$。正则和预测误差都加在 $Z$ 上。

::: concept 为什么要多一个投影器
正则会强行改变表示的形状。隔一层投影器，可以让编码器少受干扰，这在自监督学习中很常见。但也带来一个盲区：**我们检查的是 $Z$，使用的却常常是 $H$。**
:::

## 2　发现：体检报告正常，病人却不正常

作者去量了 $H$ 和 $Z$，方法很简单：把表示的总能量拆成两部分。

- **公共分量**：这批样本的平均值，所有样本都一样，不能区分任何东西。
- **样本差异**：每个样本偏离平均值的部分，有用的信息都在这里。

样本差异占总能量的比例记为 $f$。在四个控制任务上联合训练 LeWM，结果如下（论文表 1，节选，SIGReg 正则）：

| 时刻 | $f_H$（编码器） | $f_Z$（端点） | $H$ 的有效秩 | 样本间平均相似度（$H$） |
|---|---|---|---|---|
| 初始化 | 0.01% | 0.01% | 33.2 | 0.999 |
| 只用端点正则，1 轮后 | **3.3%** | 35.5% | 14.5 | 0.967 |
| 加上 SADL，1 轮后 | **98.6%** | 99.0% | 52.7 | 0.012 |

中间一行是问题所在。端点看上去已经散开不少，编码器里却有约 97% 的能量是“大家都一样”的部分，任意两张图的特征相似度高达 0.967。

::: concept 有效秩
表示虽然有几百维，但可能只有十几个方向真的在变化。有效秩就是“实际在用的方向数”。数值越大，能区分的东西越多。它只看差异的“形状”，不看差异有多大，所以初始化时的 33.2 意义不大：那时的差异只占能量的万分之一。
:::

### 为什么没有人去修它

答案藏在投影器的**批归一化**（BatchNorm）里。它做两件事：减去这批样本的平均值，再除以标准差。

::: example 用两个数看清楚
假设编码器对两张图输出一个数：$10.1$ 和 $9.9$。

- 平均值是 10，减掉后是 $0.1$ 和 $-0.1$，除以标准差 $0.1$，得到 $1$ 和 $-1$。
- 如果编码器输出的是 $110.1$ 和 $109.9$，结果**仍然是** $1$ 和 $-1$。

所以 $Z$ 看起来一直很健康。但在 $H$ 里，差异只占能量的 $0.1^2/(10^2+0.1^2)\approx0.01\%$。
:::

用数学说：给所有样本加上同一个向量，$Z$ 不变，任何只看 $Z$ 的损失也就不变，于是**沿这个方向的梯度恰好是零**。公共分量再大，也没有人推它一把。剩下的那点差异又集中在少数几个方向上，投影器只能把它们放大、混合，却无法找回编码器已经丢掉的东西。

<div class="demo" data-demo="sadl" data-title="演示：右边一切正常，左边已经挤成一团"></div>

## 3　方法：让供给跟上需求

<figure class="svg"><svg viewBox="0 0 760 226" role="img" aria-label="SADL 加在哪里"><defs><marker id="ars1" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--mut)"/></marker></defs><rect x="14" y="84" width="84" height="44" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="56.0" y="111.0" text-anchor="middle" font-size="13">图像</text><path d="M98 106H124" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><rect x="128" y="84" width="110" height="44" rx="7" fill="var(--s1)" fill-opacity=".16" stroke="var(--s1)" stroke-width="1.6"/><text x="183.0" y="111.0" text-anchor="middle" font-size="13">编码器</text><path d="M238 106H264" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><rect x="268" y="78" width="92" height="56" rx="7" fill="var(--s1)" fill-opacity=".16" stroke="var(--s1)" stroke-width="1.6"/><text x="314.0" y="103.0" text-anchor="middle" font-size="13" font-weight="700">H</text><text x="314.0" y="120.0" text-anchor="middle" font-size="11.5">编码器表示</text><path d="M360 106H386" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><rect x="390" y="84" width="122" height="44" rx="7" fill="var(--s7)" fill-opacity=".16" stroke="var(--s7)" stroke-width="1.6"/><text x="451.0" y="103.0" text-anchor="middle" font-size="13" font-weight="700">投影器</text><text x="451.0" y="120.0" text-anchor="middle" font-size="11.5">含批归一化</text><path d="M512 106H538" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><rect x="542" y="78" width="92" height="56" rx="7" fill="var(--s3)" fill-opacity=".16" stroke="var(--s3)" stroke-width="1.6"/><text x="588.0" y="103.0" text-anchor="middle" font-size="13" font-weight="700">Z</text><text x="588.0" y="120.0" text-anchor="middle" font-size="11.5">端点表示</text><path d="M634 106H660" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><rect x="664" y="84" width="84" height="44" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="706.0" y="111.0" text-anchor="middle" font-size="13">任务损失</text><path d="M588 78V44" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><rect x="520" y="12" width="136" height="32" rx="7" fill="var(--s3)" fill-opacity=".16" stroke="var(--s3)" stroke-width="1.6"/><text x="588.0" y="33.0" text-anchor="middle" font-size="12.5">端点正则 D(Z)</text><path d="M314 134V180" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><text x="322" y="160" text-anchor="start" font-size="12.5">供给 k</text><path d="M588 134V197H438" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#ars1)"/><text x="597" y="160" text-anchor="start" font-size="12.5">需求 q</text><rect x="222" y="182" width="212" height="34" rx="7" fill="var(--s2)" fill-opacity=".16" stroke="var(--s2)" stroke-width="1.6"/><text x="328.0" y="204.0" text-anchor="middle" font-size="13">SADL：供不应求才惩罚</text><path d="M222 199H183V132" fill="none" stroke="var(--s2)" stroke-width="1.7" marker-end="url(#ars1)"/><text x="172" y="172" text-anchor="end" font-size="12.5">梯度直接回到编码器</text></svg><figcaption>自绘示意图。D(Z) 的梯度必须穿过投影器，SADL 的梯度从 H 直接进入编码器。需求 q 只作参照，不传梯度。</figcaption></figure>

作者借用了经济学的说法。**需求** $q$：端点已经形成了多丰富的结构。**供给** $k$：编码器实际提供了多少可用的差异，并且有多少传到了端点。供不应求，就修正编码器；供需平衡，就停手。

### 3.1　激发：差异够不够多，够不够匀

对任意一批表示 $U$（$N$ 个样本，$d$ 维）：

$$F_{\text{exc}}(U)=\frac{\log\det\left(I+\gamma\,\Sigma_U/e_U\right)}{m\,\log(1+\gamma d/m)},\qquad m=\min(d,N-1) \tag{1}$$

::: math 逐个看符号
- $\Sigma_U$：减去平均值之后的协方差，表示各个方向上有多少差异。
- $e_U$：**没有减平均值**的平均能量。公共分量越大，它就越大。
- $\Sigma_U/e_U$：差异与总能量之比。公共分量一大，这个比值就趋近 0，**得分立刻暴露问题**。这是整个设计的关键。
- $\log\det(I+\cdot)$：相当于对每个方向的差异取对数再相加。差异集中在一个方向，不如分散在多个方向得分高。
- 分母让得分落在 0 到 1 之间。$\gamma$ 取 9。

**手算**：上面的例子只有 1 维，$\Sigma/e\approx0.0001$，得分为 $\log(1+9\times0.0001)/\log 10\approx0.0004$，几乎是 0。如果去掉公共分量，$\Sigma/e=1$，得分为 $\log 10/\log 10=1$。
:::

### 3.2　传递：差异有没有到达端点

编码器里有差异还不够，投影器可能把它们扔掉。$F_{\text{tr}}(H,Z)$ 衡量 $H$ 和 $Z$ 之间的**典型相关**：找出两边最相关的一组组方向，看相关系数 $s_i$ 有多高。

$$F_{\text{tr}}(H,Z)=\frac{1}{m}\sum_{i=1}^{m}\frac{\log(1+\gamma s_i^2)}{\log(1+\gamma)} \tag{2}$$

所有方向都完全相关，得 1；完全不相关，得 0。供给取两者中**较差**的一项，因为它才是瓶颈：

$$k=\min\{F_{\text{exc}}(H),\ F_{\text{tr}}(H,Z)\} \tag{3}$$

### 3.3　需求，以及只在不足时才惩罚

需求也看两件事：端点的差异有多丰富，端点正则满足了多少。两者取几何平均：

$$q=\sqrt{F_{\text{reg}}(Z)\cdot F_{\text{exc}}(Z)},\qquad F_{\text{reg}}(Z)=1-\frac{D(Z)}{D(0)}\ \text{（截到 0 至 1）} \tag{4}$$

$D(Z)$ 是原有的端点正则，$D(0)$ 是输出全为 0 时的值，相当于最差情况。最后的惩罚是：

$$S=\left[\log\frac{q+\epsilon}{k+\epsilon}\right]_+^2,\qquad L=L_{\text{任务}}+\lambda_D D(Z)+\lambda_S S \tag{5}$$

::: math 三个细节决定了它的性格
- $[\cdot]_+$：负数变成 0。供给超过需求时**不惩罚**，所以不会把编码器强行压成某个形状。
- $q$ **不传梯度**，否则模型可以靠“降低需求”来作弊。
- $\lambda_S$ 默认只有 0.01。它不需要多强，因为它推的正是别人推不动的方向。
:::

::: intuition 一个比方
$Z$ 是餐厅端上桌的菜，$H$ 是仓库。只检查菜的摆盘，厨师可以用很少的几样食材变出花样，顾客暂时看不出来。SADL 同时盘点仓库：菜单越丰富，要求仓库的存货也越丰富；存货够了，就不再催。
:::

## 4　用代码亲眼看一次

下面的程序构造一个公共分量很大的编码器，再分别用“只约束 $Z$”和“加上 SADL”训练 600 步。

```python
import torch, torch.nn as nn
torch.manual_seed(0)
GAMMA, RHO, EPS = 9., 1e-3, 1e-6

def stats(U):
    c = U - U.mean(0)
    return c, c.T @ c / len(U), U.pow(2).mean().clamp_min(EPS)       # 去均值、协方差、含均值的平均能量

def f_exc(U):                                                        # 激发：样本之间的差异够不够、匀不匀
    n, d = U.shape; m = min(d, n - 1); _, S, e = stats(U)
    top = torch.logdet(torch.eye(d) + GAMMA * S / e)
    return top / (m * torch.log1p(torch.tensor(GAMMA * d / m)))

def inv_sqrt(A):
    w, V = torch.linalg.eigh(A); return V @ torch.diag(w.clamp_min(1e-12).rsqrt()) @ V.T

def f_tr(H, Z):                                                      # 传递：H 的差异有多少到了 Z
    h, Sh, _ = stats(H); z, Sz, _ = stats(Z); n = len(H); m = min(H.shape[1], Z.shape[1], n - 1)
    ridge = lambda S: S + RHO * S.diagonal().mean().clamp_min(EPS) * torch.eye(len(S))
    K = inv_sqrt(ridge(Sh)) @ (h.T @ z / n) @ inv_sqrt(ridge(Sz))
    return torch.logdet(torch.eye(K.shape[1]) + GAMMA * K.T @ K) / (m * torch.log1p(torch.tensor(GAMMA)))

def supply_loss(H, Z, q_reg):
    q = (q_reg * f_exc(Z.detach())).sqrt()                           # 需求：只读数，不传梯度
    k = torch.minimum(f_exc(H), f_tr(H, Z.detach()))                 # 供给：两项中较差的一项
    return torch.log((q + EPS) / (k + EPS)).clamp_min(0).pow(2), q, k

N, D = 256, 16
X = torch.randn(N, D) * torch.linspace(1, .05, D)                    # 输入，差异集中在少数方向
var = lambda U: (stats(U)[1].trace() / D / stats(U)[2]).item()       # 样本差异占总能量的比例

def build():
    torch.manual_seed(1)
    enc = nn.Linear(D, D); proj = nn.Sequential(nn.BatchNorm1d(D), nn.Linear(D, D))   # 投影器带批归一化
    with torch.no_grad(): enc.weight.mul_(.3); enc.bias.copy_(3 * torch.randn(D))     # 偏置很大：所有样本共有的分量
    return enc, proj

def demand_loss(Z):                                                  # 一个简单的端点正则：希望 Z 的协方差接近单位阵
    return (stats(Z)[1] - torch.eye(D)).pow(2).mean()

enc, proj = build(); H = enc(X); Z = proj(H)
print(f'训练前     样本差异占能量  H {var(H):.2%}  Z {var(Z):.1%}')
g1, = torch.autograd.grad(demand_loss(Z), enc.bias, retain_graph=True)
g2, = torch.autograd.grad(supply_loss(H, Z, .9)[0], enc.bias)
print(f'公共分量收到的梯度大小  只约束 Z：{g1.norm():.0e}   SADL：{g2.norm():.0e}')

D0 = demand_loss(torch.zeros(N, D)).item()
for lam in (0, .01):
    enc, proj = build(); opt = torch.optim.Adam([*enc.parameters(), *proj.parameters()], .01)
    for step in range(600):
        H = enc(X); Z = proj(H); dz = demand_loss(Z)
        s, q, k = supply_loss(H, Z, (1 - dz.detach() / D0).clamp(0, 1))
        opt.zero_grad(); (dz + lam * s).backward(); opt.step()
    print(f'{"加上 SADL" if lam else "只约束 Z "}  样本差异占能量  H {var(H):.1%}  Z {var(Z):.1%}   需求 {q:.2f}  供给 {k:.2f}   D(Z) {dz:.4f}')
```

在 CPU 上约 4 秒跑完，输出是：

```text
训练前     样本差异占能量  H 0.11%  Z 95.4%
公共分量收到的梯度大小  只约束 Z：5e-07   SADL：2e+00
只约束 Z   样本差异占能量  H 0.6%  Z 98.2%   需求 0.95  供给 0.02   D(Z) 0.0039
加上 SADL  样本差异占能量  H 53.6%  Z 98.2%   需求 0.95  供给 0.67   D(Z) 0.0039
```

::: warn 最后两行，请对比着看
两次训练的 $D(Z)$ 都是 0.0039，$Z$ 的样本差异都是 98.2%。**只看端点，完全分不出好坏。** 而编码器里的样本差异，一个是 0.6%，一个是 53.6%。

这只是一个线性玩具，用来说明机制，不能代替论文的实验。
:::

## 5　论文报告的结果

**坍缩。** LeWM 在四个任务上联合训练，用 10 个随机种子（论文表 1，SIGReg）。按训练结束时编码器的 $f_H$ 分类：

| 设置 | 正常 | 退化 | 坍缩 | 控制成功率 |
|---|---|---|---|---|
| 不加端点正则 | 0 | 0 | 10 | 24.1% |
| 只用端点正则 | 0 | 5 | 5 | 31.9% ± 5.7 |
| **加上 SADL** | **10** | 0 | 0 | **65.0% ± 3.5** |

**换正则、换模型。** 四任务联合训练，1 轮之后的成功率（论文表 4，3 个种子的平均）：

| 模型 | 端点正则 | 原来 | 加上 SADL |
|---|---|---|---|
| LeWM | SIGReg | 37.2 | **63.0** |
| LeWM | VISReg | 47.7 | **71.6** |
| LeWM | QQWorld | 32.9 | **68.4** |
| INTACT | SIGReg | 28.2 | **95.6** |
| INTACT | VISReg | 54.4 | **95.4** |
| INTACT | QQWorld | 38.6 | **95.6** |

**图像分类**的提升小得多，而且越往后越小（论文附录）：

| 数据集 | 训练早期 | 训练结束 |
|---|---|---|
| Imagenette | 第 20 轮 35.6 → 44.5 | 第 800 轮 90.25 → 90.69 |
| CIFAR-10 | 第 1 轮 50.8 → 52.6 | 第 100 轮 78.50 → 78.52 |
| ImageNet-LT | — | 第 100 轮 22.02 → 22.81 |

**开销。** 不增加可训练参数。在 H200 上，LeWM 单任务每步从 932 毫秒变为 935 毫秒，显存从 21.7 GiB 变为 21.9 GiB，都在波动范围之内。

::: intuition 怎样理解两类任务的差距
世界模型要靠表示来区分“机械臂偏左一点”和“偏右一点”，差异被压扁就直接失败。图像分类的训练更长，原来的方法最终也能慢慢恢复，所以 SADL 主要是**让它更快**，而不是更高。
:::

## 6　消融：每个零件都有用吗

论文在 INTACT 上逐个拆掉零件（论文表 2）：

| 做法 | 最好的成功率 | 最差的种子 |
|---|---|---|
| **SADL**（权重 0.01） | 95.58 | **95.42** |
| 只看“传递” | 47.94 | 23.33 |
| 去掉“只在不足时惩罚” | **95.64** | 88.42 |
| 切断端点正则的梯度，只留 SADL | 45.69 | 33.33 |

::: warn 读表要点
- **只看最好成绩，SADL 并不是第一**，双向惩罚还略高。它的优势在**稳定**：最差的种子也有 95.42。
- 默认权重下，“传递”从未成为短板，去掉它结果完全相同。它更像一道保险，权重较大时才起作用。
- 直接在 $H$ 上加一个固定的正则，调好权重后最好成绩也能到 95.28，但在另一些权重下最差只有 25.00。
- SADL **不能取代**端点正则，两者要配合使用。
:::

需求 $q$ 自动调整的价值也在于省事：换成固定值，调好之后效果相当，但不同任务的最佳固定值从 0.5 到 0.9 不等，每次都要重新找。

## 7　应该保留哪些怀疑

**作者自己承认的局限**：
- 关于“梯度为零”的论证，只针对使用**批归一化**的投影器，其他归一化没有分析。
- “传递”只衡量线性相关，看不到非线性关系。
- 只试过 ViT-Tiny 和 ViT-S 这样的小模型。
- 在本来就健康的 CIFAR-10 上，提升与随机波动相当。

**读者可以补充的几点**：
- 两个主要测试对象中，INTACT 是同一批作者此前提出的模型。
- 论文说 SADL 能“救活”接近坍缩的模型。附录给出的情况更复杂：用默认权重接着训练的 7 个种子里，4 个明显恢复，1 个略有提高，2 个没有救回来。
- 主要的控制结果多为 3 个种子、1 到 3 轮训练。

::: note 一个来自数学的反例
2026 年 12 月的一篇预印本（[arXiv 2612.26987](https://arxiv.org/abs/2612.26987)）构造了一些精心设计的小例子，证明即使训练到**全局最优**，JEPA 类目标也可能只保留背景，而把任务需要的信息全部丢掉。其中一个例子专门针对 SADL：供给惩罚在起作用，编码器和端点仍然都只记住了背景。

这不等于 SADL 没用，那篇论文的作者也说明，这些例子并不断言完整的实际系统会失败。它提醒我们一件重要的事：**“表示很丰富”不等于“表示里有你需要的东西”。** SADL 保证样本之间有差异，但不保证是哪一种差异。
:::

## 8　能直接带走的经验

1. **不要只看端点。** 训练自监督模型时，顺手记录编码器输出的样本差异占比、有效秩和样本间平均相似度，几行代码就够。
2. **损失低不代表学得好。** 预测误差和端点正则都可能很漂亮，而编码器已经退化。
3. **留意归一化层的盲区。** 凡是减去平均值的层，都会让公共分量“隐身”。
4. **比较方法时看最差的种子**，而不只看最好的那一次。

::: note 三分钟复述
1. JEPA 类模型把正则加在投影器之后的 $Z$ 上，但真正有用的是编码器输出 $H$。
2. 批归一化减掉平均值，所以 $H$ 里巨大的公共分量收不到任何梯度，而 $Z$ 看上去正常。
3. SADL 用同一把尺子量两边：$Z$ 决定需求 $q$，$H$ 的“激发”和“传递”中较差者决定供给 $k$。
4. 只有 $k<q$ 时才惩罚，梯度直接进入编码器。
5. 作者报告，坍缩从 10 个种子中的 5 个降为 0，世界模型控制成功率大幅提高；图像分类主要是收敛更快。
:::

:::: quiz 自测
1. 为什么式 (1) 的分母要用没有减平均值的能量？如果改用减过平均值的，会怎样？
2. 投影器去掉批归一化，问题就一定消失吗？
3. 训练时发现 $D(Z)$ 很低，下游任务却很差，应该先查什么？
4. SADL 的惩罚已经是 0，能说明表示适合你的任务吗？

::: answer
1. 公共分量只出现在没有减平均值的能量里。改用减过平均值的，公共分量再大也看不出来，得分会一直很高，就和只看 $Z$ 一样被蒙蔽。
2. 不一定。没有批归一化，公共分量会得到一些梯度，但差异集中在少数方向的问题仍可能存在。论文也没有分析这种情况。
3. 查编码器输出 $H$ 的样本差异占比、有效秩和样本间相似度，看是不是只有端点健康。
4. 不能。它只说明差异足够丰富，不说明这些差异与你的任务有关。还是要用下游任务或探针来检验。
:::
::::
