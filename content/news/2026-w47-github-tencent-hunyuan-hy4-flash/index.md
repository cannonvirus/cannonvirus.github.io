---
title: "Hy4 flash: 텍스트와 이미지를 받는 저비용 MoE 모델"
date: 2026-11-23T09:00:00+09:00
description: "Tencent가 하이브리드 어텐션, LatentMoE, Engram을 결합해 작업당 비용을 크게 낮춘 220B 규모 MoE 모델 Hy4 flash를 공개했다."
tags: ["models", "efficiency"]
week: "2026-W47"
source_url: "https://github.com/Tencent-Hunyuan/Hy4-flash"
source_newsletter: "The Living Edge"
draft: false
---

> 이 글은 아래 원문을 우리말로 간추려 정리한 글입니다. 정확한 내용은 원문을 확인하십시오.
>
> 원문: [github.com/Tencent-Hunyuan/Hy4-flash](https://github.com/Tencent-Hunyuan/Hy4-flash)  
> 원문을 소개한 뉴스레터: The Living Edge

[Hy4 flash](https://github.com/Tencent-Hunyuan/Hy4-flash)는 텍스트와 이미지를 넣으면 텍스트를 생성하는 Tencent Hy 팀의 오픈 웨이트 모델이다. 전체 파라미터는 220B이지만 토큰마다 12B만 활성화하고 최대 100만 토큰의 문맥을 다루며, 문서 처리와 슬라이드 작성 같은 일상 업무 자동화에 쓰도록 설계했다.

```요약
요약: Tencent가 하이브리드 어텐션, LatentMoE, Engram을 결합해 작업당 비용을 크게 낮춘 220B 규모 MoE 모델 Hy4 flash를 공개했다.
```

```용어
전문가 혼합(Mixture-of-Experts, MoE): 여러 전문가 네트워크 가운데 일부만 골라 계산해 전체 크기에 비해 연산량을 줄이는 구조다.
엔그램 임베딩(Engram): 연속한 두세 토큰 묶음을 해시 조회로 찾아 표현을 보강하는 학습형 임베딩이다.
추측 디코딩(speculative decoding): 작은 초안 모델이 먼저 토큰을 예측하고 본 모델이 이를 검증해 생성 속도를 높이는 방식이다.
KV 캐시(KV cache): 이미 처리한 토큰의 어텐션 키와 값을 저장해 두어 다음 토큰 계산에 재사용하는 메모리다.
슬라이딩 윈도 어텐션(sliding-window attention, SWA): 각 토큰이 가까운 일정 범위의 앞선 토큰만 참조하도록 제한하는 어텐션이다.
```

## 1. 모델 구성: 220B 가운데 12B만 쓰는 구조

Hy4 flash는 전체 220B 파라미터 중 Engram 파라미터가 64B이고, 토큰마다 12B만 활성화하는 모델이다. 텍스트와 이미지를 입력으로 받아 텍스트를 생성하며, 문맥 길이는 1,048,576 토큰이다.

언어 백본은 밀집 피드포워드 층 1개와 MoE 층 41개로 이루어진 42층이며, 층 사이 정보 흐름은 항등 하이퍼커넥션(identity Hyper-Connections, iHC)이 맡는다. 비전 인코더는 SigLIP2-So400m-Patch16-Res512를 바탕으로 고쳐 MLP 프로젝터로 백본에 연결했다. 여기에 5층짜리 내장 초안 모델 DFly2(0.85B)가 더해진다.

## 2. Hy4 대비 구조 변경: 하이브리드 어텐션, LatentMoE, Engram

Hy4 flash는 Hy4와 비교해 세 가지 구조를 바꿨다.

- 하이브리드 어텐션: 희소 어텐션(IndexPool)과 슬라이딩 윈도 어텐션을 1:3 비율로 번갈아 배치한다. 전체 42층 중 희소 층이 12개, 윈도 층이 30개다.
- LatentMoE: 라우팅되는 전문가가 낮은 차원의 잠재 공간에서 동작하며, 토큰마다 512개 중 16개와 공유 전문가 1개를 활성화한다.
- Engram: 바이그램과 트라이그램 표현을 다중 헤드 해시 조회로 가져와 백본을 보강한다.

희소 어텐션 층은 그룹 단위 선택으로 최대 2,048개 토큰을 참조하고, 윈도 층은 512토큰의 인과적 창을 쓴다. 팀은 이 조합으로 KV 캐시 크기를 Hy3의 1/24, Hy4의 1/6으로 줄였다고 밝혔다.

## 3. 사전학습 성능: 활성 파라미터 대비 효율

팀은 내부 코드, 에이전트 검증 세트에서 바이트당 비트 수(BPB)를 활성 파라미터 수와 견주어 사전학습 모델의 역량을 보였다. BPB는 낮을수록 좋다.

퓨샷 벤치마크에서는 Hy4 flash Base가 MMLU 88.7, MMLU-Pro 71.1, SuperGPQA 57.8을 기록했다. 같은 표에서 Hy4 Base는 각각 91.6, 73.9, 62.7이다. 반면 U-MATH는 69.8로 DeepSeek-V4-Pro-Base의 64.8보다 높았고, MBPP-plus는 73.7로 79.1에 못 미쳤다. 팀은 중간 학습에 합성 지시 데이터가 많이 섞인 탓에 퓨샷 평가에서 답변 형식을 지키지 못하는 경우가 있어 점수가 왜곡될 수 있다고 덧붙였다.

![활성 파라미터 수에 따른 내부 코드, 에이전트 검증 세트의 바이트당 비트 수 비교 (출처: github.com/Tencent-Hunyuan/Hy4-flash)](photos/cdb4b3533d1f.png "활성 파라미터 수에 따른 내부 코드, 에이전트 검증 세트의 바이트당 비트 수 비교 (출처: github.com/Tencent-Hunyuan/Hy4-flash)")

## 4. 비용 절감 방식: 학습부터 추론까지

팀은 학습, 평가, 추론 전 단계에서 비용 효율을 우선했다. 사후 학습에서는 Hy4로부터 자기 증류(self-distillation)를 해 범용 지능을 확보하고, 강화학습으로 평균 종단 출력 토큰을 50% 줄였다.

추론에서는 메가커널과 4비트 양자화, DFly2를 함께 써서 디코딩 속도를 초당 150토큰 이상으로 끌어올렸다. DFly2는 AngelSpec으로 학습한 초안 모델로, 대상 모델의 희소 KV와 인덱서가 고른 최대 2,048개 위치를 그대로 공유한다. 그래서 문맥 길이와 무관하게 초안 토큰당 비용이 일정하고 별도 KV 메모리가 필요 없으며, 프리필 단계에는 관여하지 않아 프리필-디코드 분리 구조에도 맞는다.

평가는 공개 벤치마크 점수 대신 실제 업무에 맞췄다. 팀은 WorkBuddy의 전형적인 작업을 바탕으로 내부 벤치마크 WorkIndex를 만들고 산출물 품질, 1회 출력 길이, 작업 소요 시간을 사람 평가와 함께 살폈다.

## 5. 작업 성능과 비용: WorkIndex 기준

Hy4 flash는 WorkIndex에서 42.1점으로 Hy4 preview의 39.7점을 약간 웃돌면서 작업당 평균 비용은 Hy4 preview의 1/13, Hy4의 1/20, DeepSeek-V4.1-Flash-1017(Max 등급, 피크 시간대 가격)의 1/8이다. Hy4는 51.4점이다. WorkIndex는 슬라이드 제작과 편집, 사람과 AI의 슬라이드, 마크다운 공동 작성, 문서 편집, 스프레드시트 수정, 음성, 영상 처리, 시각 이해의 8개 평가 세트로 구성한다.

공개 벤치마크로는 DeepSWE, ProgramBench, Terminal-Bench 4.0, APEX-Agents, AutomationBench, HLE, OSWorld 2.1의 7개 에이전트 벤치마크를 함께 평가했다. 팀은 심층 검색, 문서 처리, 슬라이드 제작, 간단한 프런트엔드 데모, 컴퓨터 사용 같은 일상 업무에는 Hy4 flash를, 장기 소프트웨어 엔지니어링처럼 복잡한 작업에는 지능 상한이 높은 Hy4를 권한다.

![WorkIndex에서 Hy4 flash와 비교 모델의 성능 및 작업당 비용 (출처: github.com/Tencent-Hunyuan/Hy4-flash)](photos/b1e0ceb80a97.png "WorkIndex에서 Hy4 flash와 비교 모델의 성능 및 작업당 비용 (출처: github.com/Tencent-Hunyuan/Hy4-flash)")

![WorkIndex 점수](photos/chart-1.png "WorkIndex에서 Hy4 flash는 Hy4 preview를 약간 웃돌았다.")

## 6. 사용자 블라인드 평가: Claude Haiku 5.5와 비교

WorkBuddy 내부 사용자 85명이 27개 분류의 작업 259건을 블라인드로 평가했다. Hy4 flash의 만족도는 4점 만점에 2.79점으로 Claude Haiku 5.5의 2.81점에 근접했다.

평가 대상 모델 중 작업당 비용이 가장 낮고 종단 완료 시간 중앙값이 가장 짧았다. 중앙값은 6.7분이고 비용은 작업당 0.26위안이다. 모델은 지시 모델, FP8 양자화 모델, 사전학습 기본 모델 세 가지로 Hugging Face, ModelScope, GitCode에 공개했으며, 추론 서버는 vLLM과 SGLang을 권장한다.

![사용자 만족도, 종단 완료 시간 중앙값, 작업당 비용을 비교한 블라인드 평가 결과 (출처: github.com/Tencent-Hunyuan/Hy4-flash)](photos/373dd8eaa58c.png "사용자 만족도, 종단 완료 시간 중앙값, 작업당 비용을 비교한 블라인드 평가 결과 (출처: github.com/Tencent-Hunyuan/Hy4-flash)")

## 출처와 작성 방식

- 원문: [github.com/Tencent-Hunyuan/Hy4-flash](https://github.com/Tencent-Hunyuan/Hy4-flash)
- 원문을 소개한 뉴스레터: The Living Edge
- 함께 본 글: [Hy4 Flash vs. Qwen3.8 Flash Next: Architecture, KV Cache, and Token Efficiency](https://kaitchup.substack.com/p/hy4-flash-vs-qwen38-flash-next-architecture) (The Kaitchup 소개)
- 함께 본 글: [Tencent Launches Hy4 flash](https://www.tencent.com/tencent-launches-hy4-flash-to-power-high-speed-cost-efficient-ai-deployment-for-everyday-workflows/) (TLDR AI 소개)
- 그림: 아래에 출처가 적힌 그림은 원문에 실린 그림을 인용한 것이며 저작권은 원저작자에게 있습니다. 출처가 없는 그래프는 원문에 적힌 값으로 직접 그린 것입니다.
- 작성 방식: 직접 만든 뉴스 정리 파이프라인(서재)으로 생성하고 검수한 글입니다. 본문의 수치와 주장은 원문에서 가져온 것입니다.
- 정리 주차: 2026-W47
