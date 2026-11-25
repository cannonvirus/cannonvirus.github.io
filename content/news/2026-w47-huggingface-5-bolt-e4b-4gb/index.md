---
title: "Nemotron-3.5 Bolt-E4B-4GB: 로컬 음성, 기기 비서용 소형 언어 모델"
date: 2026-11-23T09:00:00+09:00
description: "NVIDIA가 Gemma-4-E4B-it을 강화학습으로 다듬어 다중 턴 도구 사용과 지시 따르기를 높인, Q4_K_M 정밀도의 로컬 기기용 소형 모델을 Hugging Face에 공개했다."
tags: ["models", "efficiency"]
week: "2026-W47"
source_url: "https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB"
source_newsletter: "AlphaSignal"
draft: false
---

> 이 글은 아래 원문을 우리말로 간추려 정리한 글입니다. 정확한 내용은 원문을 확인하십시오.
>
> 원문: [huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB)  
> 원문을 소개한 뉴스레터: AlphaSignal

[NVIDIA-Nemotron-3.5-Bolt-E4B-4GB](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB)는 텍스트를 넣으면 텍스트 답을 내놓는 NVIDIA의 소형 언어 모델로, Gemma-4-E4B-it을 후속 학습해 만들었다. 로컬 음성 비서와 기기 비서, 대화형 캐릭터, 임베디드 인터페이스처럼 메모리가 적고 응답이 빨라야 하는 환경에서 쓰도록 설계했다.

![원문 대표 그림 (출처: huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB)](photos/63cfc8527958.jpg "원문 대표 그림 (출처: huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB)")

```요약
요약: NVIDIA가 Gemma-4-E4B-it을 강화학습으로 다듬어 다중 턴 도구 사용과 지시 따르기를 높인, Q4_K_M 정밀도의 로컬 기기용 소형 모델을 Hugging Face에 공개했다.
```

```용어
소형 언어 모델(SLM, Small Language Model): 파라미터 수를 줄여 노트북이나 기기에서도 돌릴 수 있게 만든 언어 모델이다.
첫 토큰 지연(TTFT, Time To First Token): 요청을 보낸 뒤 모델이 첫 토큰을 내놓기까지 걸리는 시간이다.
GRPO(Group Relative Policy Optimization): 여러 답변을 묶어 서로 비교한 상대 점수로 모델을 갱신하는 강화학습 방식이다.
투기적 디코딩(speculative decoding): 작은 보조 모델이 먼저 여러 토큰을 제안하고 본 모델이 이를 검증해 생성 속도를 높이는 기법이다.
Q4_K_M 양자화(quantization): 가중치를 낮은 정밀도로 줄여 담아 모델 크기와 메모리 사용량을 줄이는 형식 가운데 하나다.
```

## 1. 모델 구성: Gemma 기반 4GB급 소형 모델

NVIDIA가 Hugging Face에 올린 이 모델은 Gemma-4-E4B-it을 바탕으로 추가 후속 학습(post-training)을 거친 소형 언어 모델이다. Gemma가 가진 대화 능력은 그대로 이어받고, 여러 차례 주고받는 대화에서의 도구 사용과 지시 따르기, 주어진 입력에 근거해 답하는 능력(input grounding)을 더 끌어올렸다고 NVIDIA는 설명한다.

전체 파라미터는 80억 개이고 실제로 쓰이는 유효 파라미터는 40억 개다. 정밀도는 Q4_K_M이며 입력과 출력 모두 최대 64K 토큰까지 다룬다. 입출력 형식은 텍스트뿐이다. 메모리를 적게 쓰고 첫 토큰 지연이 짧도록 설계해, 에이전트가 빠르게 응답하면서도 다른 애플리케이션이나 곁다리 모델 파이프라인에 쓸 메모리 여유를 남기는 것이 목표다.

같은 계열로 전체 정밀도(BF16) 판이 따로 있고, 투기적 디코딩에 쓰는 DFlash 드래프터도 별도 모델로 제공된다. 4GB 판은 이 드래프터와 함께 쓰면 생성 속도를 더 높일 수 있다.

## 2. 학습 방식: 다중 환경 강화학습

NVIDIA는 이 모델을 GRPO 기반의 다중 환경 강화학습으로 다듬었다. 학습 환경은 지시 따르기, 여러 단계에 걸친 도구 사용, 다중 턴 대화, 구조화된 출력 네 가지다. 비서형 모델이 실제로 맞닥뜨리는 상황을 겨냥해 환경을 골랐다.

학습은 학습과 추론을 분리한 비동기 강화학습 구조로 돌렸고, 소프트웨어로는 NeMo RL과 NeMo Gym을 썼다. 후속 학습 데이터의 기준 시점은 2026년 5월이며, 모델 개발 기간은 2025년 12월부터 2026년 5월까지다. NVIDIA는 Nemotron을 가중치와 학습 데이터, 학습 레시피까지 공개하는 개방형 모델 계열로 소개한다.

## 3. 추론 모드: 사고 모드와 대화 모드 제어

이 모델은 채팅 템플릿 옵션으로 동작 방식을 바꾼다. enable_thinking을 켜고 끄면 추론(사고) 모드를 선택할 수 있고, 실행 중에는 사고에 쓸 토큰 예산(thinking budget)도 조절할 수 있다. conversational_mode 옵션으로는 대화 모드를 켜고 끈다.

권장 샘플링 값은 사고 모드를 켜든 끄든 temperature 1.0, top_p 0.95로 같다. 음성 비서처럼 응답 속도가 중요한 곳에서는 사고를 끄거나 예산을 줄이고, 도구 호출이 복잡한 작업에서는 사고를 켜는 식으로 나눠 쓸 수 있다. 원문 표에 따르면 배포는 llama.cpp 기준이며 해당 배포 레시피는 아직 준비 중이다.

## 4. 벤치마크: 같은 Q4_K_M 정밀도의 4B급 모델과 비교

NVIDIA가 자체 평가 환경(NeMo Gym)에서 잰 결과, Q4_K_M끼리 비교하면 Gemma4 E4B-it보다 지시 따르기와 대화 관련 항목에서 크게 앞선다. MultiChallenge는 55.60점으로 Gemma4의 39.36점, IFBench는 64.00점으로 42.67점, IHEval은 82.40점으로 66.61점이다. 역할 연기를 보는 RoleBench도 71.21점으로 60.51점보다 높고, 근거 기반 응답을 보는 GaRAGe는 40.73점으로 30.91점이다. 도구 사용 지표인 ToolSandbox는 74.13점으로 Gemma4의 68.31점을 넘고 Qwen3.5 4B의 74.51점과 거의 같다. 평가는 RoleBench, EQ-Bench v3, RULER를 뺀 나머지를 추론 모드에서 돌렸고, 수치는 각 업체가 발표한 값과 다를 수 있다고 원문이 밝힌다.

약한 부분도 분명하다. 긴 문맥 항목에서는 Qwen3.5 4B가 앞선다. RULER(64K)는 Bolt가 85.76점, Qwen3.5 4B가 95.37점, Nemotron-3 Nano-4B가 91.31점이다. LongBench v2(48K)는 48.67점 대 58.28점이고 LongMemEval은 69.92점 대 76.60점이다. 에이전트 평가인 Tau2-Bench도 52.32점으로 Qwen3.5 4B의 61.74점에 못 미치고, BFCL-v3는 67.31점 대 70.56점이다. 감성 지능을 보는 EQ-Bench v3는 38.15점으로 Gemma4 Q4_K_M의 39.77점보다 낮다.

양자화에 따른 손실은 항목마다 달랐다. BF16에서 Q4_K_M으로 줄이면 Tau2-Bench는 55.10점에서 52.32점으로, IHEval은 84.79점에서 82.40점으로 내려갔다. 반면 MultiChallenge는 53.10점에서 55.60점으로, ToolSandbox는 68.77점에서 74.13점으로 오히려 올랐다.

![IFBench 점수 비교 (Q4_K_M)](photos/chart-1.png "NVIDIA가 NeMo Gym에서 잰 IFBench 점수다.")

![IHEval 점수 비교 (Q4_K_M)](photos/chart-2.png "NVIDIA가 NeMo Gym에서 잰 IHEval 점수다.")

## 5. 공개 일정과 용도

이 모델은 2026년 10월 23일 Hugging Face와 Build.NVIDIA.com에 함께 공개됐다. NVIDIA는 기술 보고서와 기술 블로그를 별도로 내놓았다.

NVIDIA가 밝힌 용도는 빠른 로컬 음성 비서와 기기 비서, 대화형 캐릭터, 임베디드 인터페이스다. 다중 턴 도구 사용과 지시 따르기, 입력 근거 충실성에 초점을 맞춘 모델이어서, 긴 문서를 다루는 작업보다는 짧고 잦은 상호작용에 맞춰져 있다.

## 출처와 작성 방식

- 원문: [huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB)
- 원문을 소개한 뉴스레터: AlphaSignal
- 그림: 아래에 출처가 적힌 그림은 원문에 실린 그림을 인용한 것이며 저작권은 원저작자에게 있습니다. 출처가 없는 그래프는 원문에 적힌 값으로 직접 그린 것입니다.
- 작성 방식: 직접 만든 뉴스 정리 파이프라인(서재)으로 생성하고 검수한 글입니다. 본문의 수치와 주장은 원문에서 가져온 것입니다.
- 정리 주차: 2026-W47
