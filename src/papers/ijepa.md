---
id: ijepa
short: I-JEPA
title: I-JEPA 精读：猜特征，不猜像素
kind: read
---
# I-JEPA 精读：猜特征，不猜像素

**原文**：*Self-Supervised Learning from Images with a Joint-Embedding Predictive Architecture*，Mahmoud Assran、Quentin Duval、Ishan Misra、Piotr Bojanowski、Pascal Vincent、Michael Rabbat、Yann LeCun、Nicolas Ballas（Meta AI、麦吉尔大学、Mila、纽约大学），CVPR 2023，[arXiv 2301.08243](https://arxiv.org/abs/2301.08243)。

::: warn 这一页不是译文
这篇论文以 arXiv 默认许可证发布，作者没有授权他人公开译文。所以这里是一份**精读**：由 Claude 用自己的话讲解方法和结果，图都是重新画的，数字注明了出处，仅供学习。要引用论文，请读[英文原文](https://arxiv.org/abs/2301.08243)。想看完整译文，可以读采用开放许可证的 [V-JEPA](vjepa.html)，它是同一个想法的视频版。
:::

::: summary 一句话
遮住图片的几大块，让模型根据剩下的部分，猜出被遮住部分的**特征**，而不是颜色。不需要标签，也不需要人工设计的图像变换，训练比同类方法省很多算力。
:::

## 1　它要解决什么问题

给图片打标签很贵，而没有标签的图片要多少有多少。**自监督学习**就是让模型自己给自己出题。在 I-JEPA 之前，出题的办法主要有两种。

**第一种：认出同一张图。** 把一张猫的照片裁剪、变色、翻转，得到两个版本，要求模型给出相同的特征。DINO、SimCLR、iBOT 都属于这一类。学到的特征很有“语义”，分类成绩好。缺点是这些变换全靠人来设计，而且暗中规定了什么不重要：如果总是随机变色，模型就学会忽略颜色；总是随机裁剪，就不太在意物体在哪里、有几个。换一种数据，例如医学影像或声音，这套变换就未必合适。

**第二种：把遮住的部分画出来。** 遮住图片的 75%，要求还原每个像素，MAE 就是这样。它几乎不需要人工设计，但很多力气花在草地的纹理、毛发的走向上。这些细节本来就猜不准，对认出“这是一只猫”也没有帮助。所以直接拿它的特征做分类，成绩偏低，通常要再微调整个模型。

I-JEPA 想同时得到两边的好处：**像第二种那样不依赖人工变换，像第一种那样学到语义。**

<figure class="svg"><svg viewBox="0 0 760 308" role="img" aria-label="三种自监督学习的结构"><defs><marker id="arj1" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--mut)"/></marker></defs><rect x="10" y="8" width="238" height="292" rx="9" fill="none" stroke="var(--line)"/><text x="129" y="31" text-anchor="middle" font-size="15" font-weight="700">联合嵌入</text><text x="129" y="50" text-anchor="middle" font-size="12">例：DINO、SimCLR</text><rect x="28" y="246" width="88" height="36" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="72.0" y="269.0" text-anchor="middle" font-size="13">x</text><rect x="142" y="246" width="88" height="36" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="186.0" y="269.0" text-anchor="middle" font-size="13">y</text><rect x="28" y="182" width="88" height="36" rx="7" fill="var(--s1)" fill-opacity=".16" stroke="var(--s1)" stroke-width="1.6"/><text x="72.0" y="205.0" text-anchor="middle" font-size="13">编码器</text><path d="M72 246V221" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><rect x="142" y="182" width="88" height="36" rx="7" fill="var(--s2)" fill-opacity=".16" stroke="var(--s2)" stroke-width="1.6"/><text x="186.0" y="205.0" text-anchor="middle" font-size="13">编码器</text><path d="M186 246V221" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><path d="M72 182V109L96 94" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><path d="M186 182V109L162 94" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><rect x="72" y="66" width="114" height="30" rx="7" fill="var(--s3)" fill-opacity=".16" stroke="var(--s3)" stroke-width="1.6"/><text x="129.0" y="86.0" text-anchor="middle" font-size="12">两个表示要相同</text><rect x="260" y="8" width="238" height="292" rx="9" fill="none" stroke="var(--line)"/><text x="379" y="31" text-anchor="middle" font-size="15" font-weight="700">生成式</text><text x="379" y="50" text-anchor="middle" font-size="12">例：MAE</text><rect x="278" y="246" width="88" height="36" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="322.0" y="269.0" text-anchor="middle" font-size="13">x</text><rect x="392" y="246" width="88" height="36" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="436.0" y="269.0" text-anchor="middle" font-size="13">y</text><rect x="278" y="182" width="88" height="36" rx="7" fill="var(--s1)" fill-opacity=".16" stroke="var(--s1)" stroke-width="1.6"/><text x="322.0" y="205.0" text-anchor="middle" font-size="13">编码器</text><path d="M322 246V221" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><rect x="278" y="122" width="88" height="36" rx="7" fill="var(--s7)" fill-opacity=".16" stroke="var(--s7)" stroke-width="1.6"/><text x="322.0" y="145.0" text-anchor="middle" font-size="13">解码器</text><path d="M322 182V161" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><text x="386" y="145" text-anchor="start" font-size="12">z：位置</text><path d="M384 141H369" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><path d="M322 122L340 98" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><path d="M436 246V109L418 98" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><rect x="312" y="66" width="134" height="30" rx="7" fill="var(--s2)" fill-opacity=".16" stroke="var(--s2)" stroke-width="1.6"/><text x="379.0" y="86.0" text-anchor="middle" font-size="12">比较像素</text><rect x="510" y="8" width="238" height="292" rx="9" fill="none" stroke="var(--line)"/><text x="629" y="31" text-anchor="middle" font-size="15" font-weight="700">联合嵌入预测</text><text x="629" y="50" text-anchor="middle" font-size="12">例：I-JEPA</text><rect x="528" y="246" width="88" height="36" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="572.0" y="269.0" text-anchor="middle" font-size="13">x</text><rect x="642" y="246" width="88" height="36" rx="7" fill="var(--mut)" fill-opacity=".16" stroke="var(--mut)" stroke-width="1.6"/><text x="686.0" y="269.0" text-anchor="middle" font-size="13">y</text><rect x="528" y="182" width="88" height="36" rx="7" fill="var(--s1)" fill-opacity=".16" stroke="var(--s1)" stroke-width="1.6"/><text x="572.0" y="205.0" text-anchor="middle" font-size="13">编码器</text><path d="M572 246V221" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><rect x="642" y="182" width="88" height="36" rx="7" fill="var(--s2)" fill-opacity=".16" stroke="var(--s2)" stroke-width="1.6"/><text x="686.0" y="205.0" text-anchor="middle" font-size="13">编码器</text><path d="M686 246V221" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><rect x="528" y="122" width="88" height="36" rx="7" fill="var(--s7)" fill-opacity=".16" stroke="var(--s7)" stroke-width="1.6"/><text x="572.0" y="145.0" text-anchor="middle" font-size="13">预测器</text><path d="M572 182V161" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><text x="636" y="145" text-anchor="start" font-size="12">z：位置</text><path d="M634 141H619" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><path d="M572 122L590 98" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><path d="M686 182V109L668 98" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj1)"/><rect x="562" y="66" width="134" height="30" rx="7" fill="var(--s3)" fill-opacity=".16" stroke="var(--s3)" stroke-width="1.6"/><text x="629.0" y="86.0" text-anchor="middle" font-size="12">比较表示</text></svg><figcaption>自绘示意图。三者都从一张图中取出两部分 x 和 y，区别在于“最后比较什么”。</figcaption></figure>

::: concept 三种结构的共同语言
论文用“能量”来统一描述它们：两部分内容相配，能量就低；不相配，能量就高。训练就是降低相配者的能量。
- **联合嵌入**：$x$ 和 $y$ 各自编码，要求两个表示相同。
- **生成式**：从 $x$ 直接还原出 $y$ 本身。
- **联合嵌入预测**：从 $x$ 的表示，**预测** $y$ 的表示。$z$ 告诉预测器“要猜的是哪个位置”。

第三种的关键在于，比较发生在表示空间里。$y$ 的编码器可以主动丢掉猜不准的细节，只留下值得预测的内容。
:::

::: warn 自由是有代价的
既然 $y$ 的表示也由模型自己决定，就有一个作弊办法：不管看到什么，都输出同一个向量，预测误差立刻变成 0。这叫**表示坍缩**。生成式方法没有这个问题，因为像素是固定的，不能作弊。所以 JEPA 必须额外想办法防坍缩，见第 3 节。
:::

## 2　方法：四个目标，一个上下文

<figure class="svg"><svg viewBox="0 0 760 282" role="img" aria-label="I-JEPA 的训练流程"><defs><marker id="arj2" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--mut)"/></marker></defs><text x="62" y="20" text-anchor="middle" font-size="13" font-weight="700">整张图</text><rect x="14" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="28" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="42" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="56" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="70" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="84" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="98" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="14" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="28" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="42" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="56" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="70" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="84" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="98" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="14" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="28" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="42" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="56" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="70" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="84" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="98" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="14" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="28" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="42" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="56" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="70" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="84" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="98" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="14" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="28" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="42" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="56" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="70" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="84" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="98" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="14" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="28" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="42" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="56" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="70" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="84" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="98" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="14" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="28" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="42" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="56" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="70" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="84" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><rect x="98" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--mut)"/><path d="M116 60H152" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><path d="M62 134V212H152" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><text x="208" y="20" text-anchor="middle" font-size="13" font-weight="700">挖掉目标，只留上下文</text><rect x="160" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="174" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="188" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="202" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="216" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="230" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="244" y="30" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="160" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="174" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="188" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="202" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="216" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="230" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="244" y="44" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="160" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="174" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="188" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="202" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="216" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="230" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="244" y="58" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="160" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="174" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="188" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="202" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="216" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="230" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="244" y="72" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="160" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="174" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="188" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="202" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="216" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="230" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="244" y="86" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="160" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="174" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="188" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="202" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="216" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="230" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="244" y="100" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="160" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="174" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="188" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--line)"/><rect x="202" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="216" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="230" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><rect x="244" y="114" width="12.5" height="12.5" rx="1.5" fill="var(--s1)"/><path d="M262 78H292" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><rect x="296" y="54" width="100" height="48" rx="7" fill="var(--s1)" fill-opacity=".16" stroke="var(--s1)" stroke-width="1.6"/><text x="346.0" y="75.0" text-anchor="middle" font-size="13" font-weight="700">学生编码器</text><text x="346.0" y="92.0" text-anchor="middle" font-size="11.5">只看蓝色块</text><path d="M396 78H428" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><rect x="432" y="54" width="104" height="48" rx="7" fill="var(--s7)" fill-opacity=".16" stroke="var(--s7)" stroke-width="1.6"/><text x="484.0" y="75.0" text-anchor="middle" font-size="13" font-weight="700">预测器</text><text x="484.0" y="92.0" text-anchor="middle" font-size="11.5">窄，宽 384</text><text x="484" y="24" text-anchor="middle" font-size="12">每个目标的位置</text><path d="M484 30V51" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><path d="M536 78H566" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><text x="622" y="20" text-anchor="middle" font-size="13" font-weight="700">预测的特征</text><rect x="572" y="58" width="22" height="40" rx="3" fill="var(--s2)" fill-opacity=".55" stroke="var(--s2)"/><rect x="599" y="58" width="22" height="40" rx="3" fill="var(--s3)" fill-opacity=".55" stroke="var(--s3)"/><rect x="626" y="58" width="22" height="40" rx="3" fill="var(--s4)" fill-opacity=".55" stroke="var(--s4)"/><rect x="653" y="58" width="22" height="40" rx="3" fill="var(--s5)" fill-opacity=".55" stroke="var(--s5)"/><rect x="156" y="188" width="130" height="48" rx="7" fill="var(--s2)" fill-opacity=".16" stroke="var(--s2)" stroke-width="1.6"/><text x="221.0" y="209.0" text-anchor="middle" font-size="13" font-weight="700">老师编码器</text><text x="221.0" y="226.0" text-anchor="middle" font-size="11.5">看整张图</text><path d="M286 212H330" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><text x="404" y="170" text-anchor="middle" font-size="13" font-weight="700">输出之后再挑出 4 块</text><rect x="356" y="180" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="369" y="180" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="382" y="180" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="395" y="180" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="408" y="180" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="421" y="180" width="11.5" height="11.5" rx="1.5" fill="var(--s3)"/><rect x="434" y="180" width="11.5" height="11.5" rx="1.5" fill="var(--s3)"/><rect x="356" y="193" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="369" y="193" width="11.5" height="11.5" rx="1.5" fill="var(--s2)"/><rect x="382" y="193" width="11.5" height="11.5" rx="1.5" fill="var(--s2)"/><rect x="395" y="193" width="11.5" height="11.5" rx="1.5" fill="var(--s2)"/><rect x="408" y="193" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="421" y="193" width="11.5" height="11.5" rx="1.5" fill="var(--s3)"/><rect x="434" y="193" width="11.5" height="11.5" rx="1.5" fill="var(--s3)"/><rect x="356" y="206" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="369" y="206" width="11.5" height="11.5" rx="1.5" fill="var(--s2)"/><rect x="382" y="206" width="11.5" height="11.5" rx="1.5" fill="var(--s2)"/><rect x="395" y="206" width="11.5" height="11.5" rx="1.5" fill="var(--s2)"/><rect x="408" y="206" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="421" y="206" width="11.5" height="11.5" rx="1.5" fill="var(--s3)"/><rect x="434" y="206" width="11.5" height="11.5" rx="1.5" fill="var(--s3)"/><rect x="356" y="219" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="369" y="219" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="382" y="219" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="395" y="219" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="408" y="219" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="421" y="219" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="434" y="219" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="356" y="232" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="369" y="232" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="382" y="232" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="395" y="232" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="408" y="232" width="11.5" height="11.5" rx="1.5" fill="var(--s4)"/><rect x="421" y="232" width="11.5" height="11.5" rx="1.5" fill="var(--s4)"/><rect x="434" y="232" width="11.5" height="11.5" rx="1.5" fill="var(--s4)"/><rect x="356" y="245" width="11.5" height="11.5" rx="1.5" fill="var(--s5)"/><rect x="369" y="245" width="11.5" height="11.5" rx="1.5" fill="var(--s5)"/><rect x="382" y="245" width="11.5" height="11.5" rx="1.5" fill="var(--s5)"/><rect x="395" y="245" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="408" y="245" width="11.5" height="11.5" rx="1.5" fill="var(--s4)"/><rect x="421" y="245" width="11.5" height="11.5" rx="1.5" fill="var(--s4)"/><rect x="434" y="245" width="11.5" height="11.5" rx="1.5" fill="var(--s4)"/><rect x="356" y="258" width="11.5" height="11.5" rx="1.5" fill="var(--s5)"/><rect x="369" y="258" width="11.5" height="11.5" rx="1.5" fill="var(--s5)"/><rect x="382" y="258" width="11.5" height="11.5" rx="1.5" fill="var(--s5)"/><rect x="395" y="258" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="408" y="258" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="421" y="258" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><rect x="434" y="258" width="11.5" height="11.5" rx="1.5" fill="var(--line)"/><path d="M452 226H566" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><text x="622" y="186" text-anchor="middle" font-size="13" font-weight="700">目标特征</text><rect x="572" y="202" width="22" height="40" rx="3" fill="var(--s2)" stroke="var(--s2)"/><rect x="599" y="202" width="22" height="40" rx="3" fill="var(--s3)" stroke="var(--s3)"/><rect x="626" y="202" width="22" height="40" rx="3" fill="var(--s4)" stroke="var(--s4)"/><rect x="653" y="202" width="22" height="40" rx="3" fill="var(--s5)" stroke="var(--s5)"/><path d="M624 102V168" fill="none" stroke="var(--mut)" stroke-width="1.7" marker-end="url(#arj2)"/><text x="634" y="132" text-anchor="start" font-size="12.5">误差：平方距离</text><text x="634" y="149" text-anchor="start" font-size="12">梯度只往上走</text><path d="M346 104C346 150 230 140 222 185" fill="none" stroke="var(--mut)" stroke-width="1.7" stroke-dasharray="5 4" marker-end="url(#arj2)"/><text x="214" y="158" text-anchor="end" font-size="12">缓慢复制参数</text></svg><figcaption>自绘示意图，网格简化为 7×7，实际是 14×14 或 16×16。虚线表示指数移动平均，不传梯度。</figcaption></figure>

以一张 $224\times224$ 的图为例，每 $16\times16$ 像素切成一块，共 $14\times14=196$ 块。

**第一步，做出目标。** 老师编码器看**整张**图，输出 196 个特征向量。然后随机选 4 个长方形区域，每个占全图的 15% 到 20%，长宽比在 0.75 到 1.5 之间，把里面的特征取出来作为标准答案。4 个区域可以重叠。

**第二步，做出上下文。** 随机选一个占全图 85% 到 100% 的正方形，再把与 4 个目标重叠的部分**全部挖掉**，否则答案就直接露在外面。学生编码器只处理剩下的这些块。

**第三步，预测。** 对每个目标区域，把上下文的特征和一组“提问 token”一起送进预测器。提问 token 都是同一个可学习的向量，只是加上了不同的位置编码，意思是“请告诉我第 37 块是什么”。4 个目标分别预测，共运行 4 次。

**第四步，算误差并更新。** 误差是预测特征与目标特征的平方距离，对 4 个目标取平均：

$$\mathcal{L}=\frac{1}{M}\sum_{i=1}^{M}\sum_{j\in B_i}\left\lVert \hat{s}_{y_j}-s_{y_j}\right\rVert_2^2 \tag{1}$$

::: math 逐个看符号
- $M$：目标区域的个数，取 4。
- $B_i$：第 $i$ 个目标区域包含哪些块。
- $s_{y_j}$：老师给出的第 $j$ 块的特征，当作固定的答案。
- $\hat{s}_{y_j}$：预测器猜的第 $j$ 块的特征。
- $\lVert\cdot\rVert_2^2$：各维误差的平方和。

**手算一个。** 假设特征只有 2 维，某块的答案是 $(1.0,\,0.5)$，猜的是 $(0.8,\,0.9)$，那么这一块的误差是 $0.2^2+0.4^2=0.04+0.16=0.20$。
:::

<div class="demo" data-demo="jmask" data-title="演示：换一种遮法，任务难度完全不同"></div>

::: example 上下文实际剩下多少
选的正方形很大，但挖掉 4 个目标后，平均只剩 46% 左右（可以在演示中看到）。论文的表里写的是 **25%**，因为同一块显卡上的图片要拼成整齐的矩阵，所有图片都截到最少的那一张。演示里按每批 128 张模拟，正好也是 25% 左右。所以编码器每次只处理大约 49 块，注意力的计算量约为整张图的十六分之一，这是它省算力的一个原因。
:::

## 3　怎样防止坍缩

I-JEPA 用了三样东西，缺一不可：

1. **停止梯度**：老师的输出当成常数，不允许通过“让答案变简单”来降低误差。
2. **指数移动平均**：老师的参数是学生参数的缓慢平均，$\bar\theta\leftarrow m\bar\theta+(1-m)\theta$。$m$ 从 0.996 逐渐升到 1.0。
3. **不对称的预测器**：只有学生这一边有预测器。

::: example 0.996 有多慢
每一步，老师只吸收学生的 0.4%。大约要 $\ln 0.5/\ln 0.996\approx173$ 步，才会换掉一半的参数。
:::

<div class="demo" data-demo="jcollapse" data-title="演示：亲手让表示坍缩，再阻止它"></div>

::: note 为什么有效，至今没有完全讲清
从数学上看，“全部输出相同”依然是误差为 0 的解。这三样东西并没有消除它，只是让训练过程**通常不会走到那里**。演示里去掉预测器，即使保留停止梯度也会坍缩，说明起作用的是训练动态，而不是损失函数本身。这个缺口引出了后来的一系列工作，见 [SADL 精读](sadl.html)。
:::

## 4　用几十行代码写出来

下面是一个能直接运行的最小版本。图片换成了随机生成的平滑色块，目的只是看清流程。

```python
import copy, torch, torch.nn as nn
torch.manual_seed(0)
S, P, D = 14, 4, 64                                   # 14×14 块，每块 4×4 像素，特征 64 维
def tower(dim, depth):
    layer = nn.TransformerEncoderLayer(dim, 4, dim * 4, 0., 'gelu', batch_first=True, norm_first=True)
    return nn.TransformerEncoder(layer, depth, nn.LayerNorm(dim), enable_nested_tensor=False)

class Encoder(nn.Module):
    def __init__(s):
        super().__init__()
        s.patch, s.pos, s.net = nn.Conv2d(3, D, P, P), nn.Parameter(torch.randn(1, S * S, D) * .02), tower(D, 2)
    def forward(s, img, keep=None):
        x = s.patch(img).flatten(2).mT + s.pos        # (批, 196, D)
        return s.net(x if keep is None else x[:, keep])   # 上下文编码器：只处理看得见的块

class Predictor(nn.Module):
    def __init__(s, w=32):                            # 比编码器窄
        super().__init__()
        s.inp, s.net, s.out = nn.Linear(D, w), tower(w, 2), nn.Linear(w, D)
        s.pos, s.mask = nn.Parameter(torch.randn(1, S * S, w) * .02), nn.Parameter(torch.zeros(1, 1, w))
    def forward(s, ctx, keep, tgt):
        q = (s.mask + s.pos[:, tgt]).expand(len(ctx), -1, -1)      # “请告诉我这些位置是什么”
        h = s.net(torch.cat([s.inp(ctx) + s.pos[:, keep], q], 1))
        return s.out(h[:, -len(tgt):])

def block(lo, hi, a, b):                              # 随机矩形，返回块的编号
    scale, ratio = torch.empty(1).uniform_(lo, hi).item(), torch.empty(1).uniform_(a, b).item()
    h, w = (min(S, round((S * S * scale * r) ** .5)) for r in (ratio, 1 / ratio))
    y, x = torch.randint(S - h + 1, (1,)).item(), torch.randint(S - w + 1, (1,)).item()
    return (torch.arange(y, y + h)[:, None] * S + torch.arange(x, x + w)).flatten()

student, pred = Encoder(), Predictor()
teacher = copy.deepcopy(student).requires_grad_(False)
opt = torch.optim.AdamW([*student.parameters(), *pred.parameters()], 1e-3, weight_decay=.05)
STEPS = 200
for step in range(STEPS):
    img = nn.functional.interpolate(torch.randn(32, 3, 4, 4), S * P, mode='bicubic')   # 平滑的随机图，代替真实照片
    targets = [block(.15, .2, .75, 1.5) for _ in range(4)]
    ctx = block(.85, 1., 1., 1.)
    keep = ctx[~torch.isin(ctx, torch.cat(targets))]               # 从上下文中挖掉所有目标
    with torch.no_grad():
        full = nn.functional.layer_norm(teacher(img), (D,))        # 老师看整张图，之后才挑出目标位置
    z = student(img, keep)
    loss = sum((pred(z, keep, t) - full[:, t]).pow(2).mean() for t in targets) / 4
    opt.zero_grad(); loss.backward(); opt.step()
    m = .996 + (1 - .996) * step / STEPS                           # 老师更新得越来越慢
    with torch.no_grad():
        for a, b in zip(teacher.parameters(), student.parameters()): a.lerp_(b, 1 - m)
    if step % 50 == 0 or step == STEPS - 1:
        print(f'{step:3d}  损失 {loss.item():.3f}  看得见 {len(keep)}/196  不同图片之间的特征标准差 {z.mean(1).std(0).mean():.3f}')
```

在普通 CPU 上约 20 秒跑完，误差从 1.3 降到 0.7 左右，而不同图片的特征标准差保持在 0.5 上下，没有坍缩。

::: warn 与正式实现的差别
正式版本里，每张图各自采样掩码，再在批内截齐；这里整批共用一组掩码，代码更短。另外，正式训练用 2048 的批量、几百轮 ImageNet，学习率先升后降，权重衰减从 0.04 升到 0.4。另有两处论文与[官方代码](https://github.com/facebookresearch/ijepa)不同：代码会对老师的输出做层归一化（上面照做了），损失用的是 smooth L1，而论文写的是平方距离（上面按论文写）。
:::

## 5　结果怎么样

**只训练一个线性分类器**，编码器完全不动，看特征本身的质量（ImageNet，论文表 1，节选）：

| 方法 | 是否需要人工变换 | 模型 | 训练轮数 | 准确率 |
|---|---|---|---|---|
| MAE | 否 | ViT-H/14 | 1600 | 77.2 |
| data2vec | 否 | ViT-L/16 | 1600 | 77.3 |
| CAE | 否 | ViT-L/16 | 1600 | 78.1 |
| **I-JEPA** | 否 | ViT-H/14 | **300** | **79.3** |
| **I-JEPA**（448 分辨率） | 否 | ViT-H/16 | **300** | **81.1** |
| iBOT | 是 | ViT-L/16 | 250 | 81.0 |

**标签很少时。** 只给 1% 的标签，每类大约 12 到 13 张图，ViT-H/14 的 I-JEPA 得到 73.3，同样大小的 MAE 是 71.5。分辨率提高到 448 后是 77.3，超过了依赖人工变换的 MSN（75.7）。

**换到别的任务。** 这张表最能看出三类方法的性格（论文表 3、表 4，线性分类器）：

| 方法 | CIFAR100 分类 | iNat18 细分类 | Clevr 数物体 | Clevr 判断远近 |
|---|---|---|---|---|
| MAE（画像素） | 77.3 | 32.9 | **90.5** | **72.4** |
| iBOT（认同一张图） | **88.3** | **57.3** | 85.7 | 62.8 |
| **I-JEPA**（猜特征） | 87.5 | 47.6 | 86.7 | **72.4** |

::: intuition 怎样读这张表
- MAE 懂几何，不太懂语义。
- iBOT 懂语义，但随机裁剪让它对距离不敏感。
- I-JEPA 分类接近 iBOT，判断远近与 MAE 持平。它不是每项第一，却是**最均衡**的。区分上千种动植物的 iNat18 仍是明显短板。
:::

**省多少算力。** 论文报告，ViT-H/14 用 16 块 A100 训练不到 72 小时。与 MAE 相比，每一步因为多跑一个老师而慢约 7%，但需要的步数约为五分之一。与 iBOT 相比，I-JEPA 的 ViT-H/14 甚至比 iBOT 小得多的 ViT-S/16 还省（论文称快 2.5 倍以上）。

::: note 到底比 MAE 省几倍
论文引言说，同为 ViT-H/14，效率比 MAE 高 10 倍以上。但按“每步慢 7%、步数约五分之一”推算，只有 $5/1.07\approx4.7$ 倍。两处的口径不同，论文没有展开说明，引用时最好写清是哪一个。
:::

::: warn 一个容易忽略的对照
如果**微调整个模型**、用全部标签，MAE 是 87.8，I-JEPA 是 87.1，MAE 反而略高（论文附录，均为 448 分辨率的 ViT-H，前者训练 1600 轮，后者 300 轮）。所以准确的说法是：I-JEPA 的优势在于**不微调就好用、训练便宜**，而不是在所有情况下都更强。
:::

## 6　最重要的发现：怎么遮，比用什么模型更关键

模型和损失完全不变，只换遮挡方式（论文表 6，只用 1% 标签）：

| 遮挡方式 | 做法 | 准确率 |
|---|---|---|
| **多块** | 4 个中等大小的目标，分散的上下文 | **54.2** |
| 一个大块 | 遮住占 60% 的一整块 | 20.2 |
| 随机小块 | 零散地遮住 60% | 17.6 |
| 四分之一 | 看一个角，猜另外三个角 | 15.5 |

相差超过 30 个百分点。再看细节：

<figure class="svg"><svg viewBox="0 0 760 228" role="img" aria-label="掩码设置的消融"><defs><marker id="arj3" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--mut)"/></marker></defs><text x="14" y="20" text-anchor="start" font-size="13" font-weight="700">目标块多大（占全图）</text><rect x="14.0" y="140.0" width="37.7" height="48.0" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="32.8" y="134.0" text-anchor="middle" font-size="12.5">19.2</text><text x="32.8" y="205" text-anchor="middle" font-size="11.5">7.5%–</text><text x="32.8" y="219" text-anchor="middle" font-size="11.5">20%</text><rect x="59.7" y="90.0" width="37.7" height="98.0" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="78.5" y="84.0" text-anchor="middle" font-size="12.5">39.2</text><text x="78.5" y="205" text-anchor="middle" font-size="11.5">10%–</text><text x="78.5" y="219" text-anchor="middle" font-size="11.5">20%</text><rect x="105.3" y="82.0" width="37.7" height="106.0" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="124.2" y="76.0" text-anchor="middle" font-size="12.5">42.4</text><text x="124.2" y="205" text-anchor="middle" font-size="11.5">12.5%–</text><text x="124.2" y="219" text-anchor="middle" font-size="11.5">20%</text><rect x="151.0" y="52.5" width="37.7" height="135.5" rx="3" fill="var(--s1)" fill-opacity="1"/><text x="169.8" y="46.5" text-anchor="middle" font-size="12.5" font-weight="700">54.2</text><text x="169.8" y="205" text-anchor="middle" font-size="11.5">15%–</text><text x="169.8" y="219" text-anchor="middle" font-size="11.5">20%</text><rect x="196.7" y="90.8" width="37.7" height="97.2" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="215.5" y="84.8" text-anchor="middle" font-size="12.5">38.9</text><text x="215.5" y="205" text-anchor="middle" font-size="11.5">20%–</text><text x="215.5" y="219" text-anchor="middle" font-size="11.5">25%</text><rect x="242.3" y="104.0" width="37.7" height="84.0" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="261.2" y="98.0" text-anchor="middle" font-size="12.5">33.6</text><text x="261.2" y="205" text-anchor="middle" font-size="11.5">20%–</text><text x="261.2" y="219" text-anchor="middle" font-size="11.5">30%</text><path d="M10 188H284" stroke="var(--mut)"/><text x="312" y="20" text-anchor="start" font-size="13" font-weight="700">目标块几个</text><rect x="312.0" y="165.5" width="42.0" height="22.5" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="333.0" y="159.5" text-anchor="middle" font-size="12.5">9.0</text><text x="333.0" y="205" text-anchor="middle" font-size="11.5">1 个</text><rect x="362.0" y="133.0" width="42.0" height="55.0" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="383.0" y="127.0" text-anchor="middle" font-size="12.5">22.0</text><text x="383.0" y="205" text-anchor="middle" font-size="11.5">2 个</text><rect x="412.0" y="66.8" width="42.0" height="121.2" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="433.0" y="60.8" text-anchor="middle" font-size="12.5">48.5</text><text x="433.0" y="205" text-anchor="middle" font-size="11.5">3 个</text><rect x="462.0" y="52.5" width="42.0" height="135.5" rx="3" fill="var(--s1)" fill-opacity="1"/><text x="483.0" y="46.5" text-anchor="middle" font-size="12.5" font-weight="700">54.2</text><text x="483.0" y="205" text-anchor="middle" font-size="11.5">4 个</text><path d="M308 188H508" stroke="var(--mut)"/><text x="536" y="20" text-anchor="start" font-size="13" font-weight="700">上下文至少多大</text><rect x="536.0" y="110.0" width="42.0" height="78.0" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="557.0" y="104.0" text-anchor="middle" font-size="12.5">31.2</text><text x="557.0" y="205" text-anchor="middle" font-size="11.5">40% 起</text><rect x="586.0" y="70.2" width="42.0" height="117.8" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="607.0" y="64.2" text-anchor="middle" font-size="12.5">47.1</text><text x="607.0" y="205" text-anchor="middle" font-size="11.5">65% 起</text><rect x="636.0" y="64.8" width="42.0" height="123.2" rx="3" fill="var(--mut)" fill-opacity="0.5"/><text x="657.0" y="58.8" text-anchor="middle" font-size="12.5">49.3</text><text x="657.0" y="205" text-anchor="middle" font-size="11.5">75% 起</text><rect x="686.0" y="52.5" width="42.0" height="135.5" rx="3" fill="var(--s1)" fill-opacity="1"/><text x="707.0" y="46.5" text-anchor="middle" font-size="12.5" font-weight="700">54.2</text><text x="707.0" y="205" text-anchor="middle" font-size="11.5">85% 起</text><path d="M532 188H732" stroke="var(--mut)"/></svg><figcaption>纵轴是只用 1% 标签时的 ImageNet 准确率（%），ViT-B/16 预训练 300 轮。蓝色是论文采用的设置。数据来自论文附录的掩码消融表，图为重新绘制。</figcaption></figure>

::: intuition 规律是“不太容易，也不太难”
- 目标**太小**，只需要接上旁边的纹理，不必理解内容。
- 目标**太大**，上下文所剩无几，变成纯粹的瞎猜。
- 目标**太少**，一张图只练一次，学得慢。
- 上下文**太小**，线索不够。

15% 到 20% 恰好相当于一个“部件”：一个狗头、一只车轮。要猜对它，就得先认出这是狗、是车。
:::

还有两个对照同样值得记住：

| 改动 | 原做法 | 改动后 |
|---|---|---|
| 目标从特征换成像素 | **66.9** | 40.7 |
| 先遮挡、再让老师编码（老师看不到周围） | **67.3** | 56.1 |

第一行说明“猜特征”是核心，而不是锦上添花。第二行说明，老师要**先看完整张图，再挑出目标**，这样每个目标特征才包含上下文的含义。

*以上均为只用 1% 标签的 ImageNet 准确率。两行的模型和训练轮数不同，只能行内比较。*

## 7　预测器到底学到了什么

作者冻结 I-JEPA，另外训练一个生成模型，把预测器输出的特征“翻译”回图片。用不同的随机种子多画几次：**每次都一样的部分，是预测里真正包含的信息；每次都变的部分，是生成模型自己补的。**

结果是，鸟的背部、汽车的车顶，位置和朝向每次都对；而羽毛的纹理、背景的样子每次都不同。这正是设计者想要的：保留“是什么、朝哪边”，丢掉“每根羽毛怎么长”。

## 8　局限与后续

- **只有静态图片**，学不到运动和因果。[V-JEPA](vjepa.html) 把它搬到视频上。
- **防坍缩靠经验**，动量、权重衰减等设置需要仔细调，损失的高低也不能反映特征好坏。[SADL](sadl.html) 等工作试图改用可以度量的正则。
- **掩码参数很敏感**，换分辨率或数据时需要重新确认。
- 它输出的是特征，**不能直接生成图片**，也不能对话。在多模态大模型里，这类编码器通常充当“眼睛”，见[笔记第 11 章](llm-notes-11.html)。

::: note 三分钟复述
1. 旧方法要么依赖人工变换（DINO），要么浪费力气画像素（MAE）。
2. I-JEPA 遮住 4 个中等大小的块，根据剩余部分预测它们的**特征**。
3. 答案来自缓慢更新的老师，老师看整张图，不接收梯度。
4. 掩码的设计决定成败：54.2 对 20 以下。
5. 特征不微调就好用，语义和几何兼顾，训练轮数只有 MAE 的约五分之一。
:::

:::: quiz 自测
1. 为什么要从上下文中挖掉与目标重叠的部分？
2. 预测误差一路降到 0，是好消息吗？
3. 目标换成每个占 3% 的小块，你预计会怎样？
4. 如果你的任务是数清图里有几个零件，会先试 MAE、iBOT 还是 I-JEPA 的特征？

::: answer
1. 否则答案就在输入里，直接抄过来就行，学不到东西。
2. 多半是坏消息。真实图片总有猜不准的地方，误差为 0 往往意味着所有特征都变成了一样，也就是坍缩。要同时看特征的标准差。
3. 会明显变差。小块只需要延续邻近纹理。论文里把下限从 15% 降到 7.5%，准确率就从 54.2 掉到 19.2。
4. 按论文的 Clevr 计数结果，MAE（90.5）优于 I-JEPA（86.7）和 iBOT（85.7）。如果同时还要分类，I-JEPA 更均衡。最好用自己的数据实测。
:::
::::
