---
title: "나노 바나나 3: 장면을 요소별로 편집하는 이미지 생성 모델"
date: 2026-12-14T09:00:00+09:00
description: "구글은 검색 결과와 영상을 참조해 이미지를 만들고, 지정한 영역만 고치거나 장면을 편집 가능한 레이어로 나누는 나노 바나나 3를 공개했다."
tags: ["generative-media", "vision"]
week: "2026-W50"
source_url: "https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3"
source_newsletter: "Deep Learning Weekly"
draft: false
---

> 이 글은 아래 원문을 우리말로 간추려 정리한 글입니다. 정확한 내용은 원문을 확인하십시오.
>
> 원문: [cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3](https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)  
> 원문을 소개한 뉴스레터: Deep Learning Weekly

[나노 바나나 3(Nano Banana 3)](https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)는 글이나 참조 이미지, 영상을 받아 새 이미지를 만들고, 기존 그림을 넣으면 지정한 부분을 고치거나 배경과 사물을 따로 꺼내 주는 구글의 이미지 모델이다. 디자이너는 포스터의 배치를 유지하면서 제목을 바꿀 수 있고, 개발자는 API를 통해 문구와 사물이 편집 가능한 상태로 담긴 파일을 받을 수 있다.

```요약
요약: 구글은 검색 결과와 영상을 참조해 이미지를 만들고, 지정한 영역만 고치거나 장면을 편집 가능한 레이어로 나누는 나노 바나나 3를 공개했다.
```

```용어
근거 기반 생성(grounding): 모델이 검색으로 찾은 정보나 이미지를 근거로 삼아 결과물을 만드는 방식이다.
이진 마스크(binary mask): 원본에서 수정할 영역과 유지할 영역을 흰색과 검은색으로 구분한 그림이다.
레이어 분해(layer decomposition): 한 장으로 합쳐진 이미지를 배경과 사물처럼 개별 편집이 가능한 층으로 나누는 작업이다.
확장형 벡터 그래픽(SVG): 글자와 도형을 개별 요소로 기술하고 픽셀 이미지도 함께 담을 수 있는 그래픽 파일 형식이다.
업샘플링(upsampling): 기존 이미지의 픽셀 수를 늘려 더 높은 해상도의 이미지를 만드는 처리다.
```

## 1. 장면에 담을 정보와 배경의 선택

구글 클라우드의 개발자 안내에 따르면, 나노 바나나 3는 무엇을 그릴지에 따라 웹 문서와 이미지를 찾아 생성에 반영한다. 시점이 중요한 장면이라면 웹 검색으로 최근 정보를 확인해 묘사할 내용을 정하고, 실제 건축물이나 사물의 생김새가 중요하다면 이미지 검색으로 시각 자료를 참조한다. 이런 근거 기반 생성(grounding)에서는 두 검색을 함께 쓸 수 있으며, 개발자는 응답에서 모델이 어떤 검색어를 썼고 어느 주소를 인용했는지 확인할 수 있다.

화면의 형태와 배경은 장면의 내용과 별도로 정할 수 있다. 모델은 요청문을 읽고 어울리는 가로세로 비율을 고르기도 하고, 개발자가 가로와 세로를 픽셀 단위로 지정하면 그 크기에 맞춰 그림을 구성하기도 한다. 배경을 모델에 맡기면 같은 스티커 요청이라도 설명에 따라 불투명한 바탕을 그릴 수 있다. 투명 배경을 명시하면 스티커 둘레의 바탕이 비어 있는 이미지를 처음부터 생성한다.

투명 배경 처리는 이미 그려진 장면에도 적용된다. 기존 이미지에서 원하는 피사체를 지정하면 모델이 윤곽을 찾아 주변 배경에서 분리한다. 새로 만든 이미지에는 이전 모델과 마찬가지로 구글의 신스아이디(SynthID) 워터마크와 콘텐츠 출처 정보를 담는 C2PA 자격 증명이 자동으로 붙는다.

![투명 배경으로 생성한 스티커 예시 (출처: cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)](photos/2ab57ae48788.jpg "투명 배경으로 생성한 스티커 예시 (출처: cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)")

## 2. 영상 속 장면을 바탕으로 만든 정지 이미지

구글 클라우드는 영상도 이미지 생성의 참조 자료로 받는다고 설명한다. 모델은 영상을 이루는 프레임을 읽어 화면에 무엇이 등장하는지 파악하고, 그 내용을 토대로 새 정지 이미지를 합성한다. 영상에 나온 소재는 살리면서 표현 형식은 삽화로 바꾸거나, 영상의 주제를 한눈에 보여 주는 인포그래픽으로 구성할 수 있다.

영상 입력과 이미지 출력은 한 요청에서 이뤄진다. 개발자가 유튜브나 클라우드 저장소의 영상 주소를 전달하면 모델이 해당 영상을 참조하며, 가지고 있는 영상 파일을 직접 보내도 된다. 어떤 결과물을 받을지는 요청문으로 정한다. 같은 영상에서도 대표 장면을 보여 주는 미리보기 이미지와 장면 전개를 담은 스토리보드처럼 구성이 다른 결과물을 만들 수 있다.

![영상 프레임을 참조해 새로 구성한 이미지 예시 (출처: cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)](photos/fb3c20c71673.png "영상 프레임을 참조해 새로 구성한 이미지 예시 (출처: cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)")

## 3. 여러 참조 이미지에 걸친 피사체의 일관성

구글은 나노 바나나 3가 여러 사진에서 가져온 인물과 제품을 새 장면에서도 알아볼 수 있게 묘사한다고 설명한다. 한 요청에 인물 사진과 의류, 소품 사진을 함께 넣으면 각 사진이 합성할 장면의 기준이 된다. 옷을 입은 모습을 새로 그릴 때 인물의 인상은 인물 사진에서, 옷의 생김새와 브랜드를 드러내는 세부 요소는 제품 사진에서 가져오는 식이다.

참조 대상에는 개별 사물뿐 아니라 여러 그림이 공유할 디자인 양식도 포함된다. 제품이나 장면이 바뀌어도 같은 참조 이미지 묶음을 토대로 일련의 그림에 일관된 스타일을 반영할 수 있다. 생성한 뒤에는 대화를 이어 가며 원하는 부분을 고친다. 포스터 제목을 바꿔 달라고 하면 기존 배치를 유지하면서 문구를 교체하고, 특정 색상 코드나 글꼴 이름을 주면 해당 요소의 표현을 조정한다.

![여러 참조 이미지의 피사체와 소품을 한 장면에 배치한 합성 예시 (출처: cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)](photos/006f55f3ea6d.jpg "여러 참조 이미지의 피사체와 소품을 한 장면에 배치한 합성 예시 (출처: cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)")

## 4. 마스크로 지정하는 부분 편집의 범위

구글 클라우드의 안내에서 수정 범위를 가장 분명하게 전달하는 수단은 이진 마스크(binary mask)다. 원본과 가로, 세로 픽셀 수가 정확히 같은 무손실 PNG에 바꿀 곳은 흰색, 보존할 곳은 검은색으로 표시한다. 한 차례의 편집에는 불투명한 원본 한 장과 마스크 한 장을 짝지어 넣으며, 바꿀 대상의 모습을 보여 주는 참조 이미지는 별도로 덧붙일 수 있다.

마스크의 경계에서는 주변 픽셀도 달라질 수 있다. 모델은 흰색 영역에 수정을 집중하지만 새로 그린 부분이 기존 장면의 빛이나 그림자와 자연스럽게 이어지도록 경계 부근을 조정한다. 함께 바뀌어야 할 세부 요소까지 확실하게 지정하려면 그 부분도 흰색 영역에 포함해야 한다. 구글은 이진 마스크로 편집할 때 원본을 2K 이하로 두고, 더 큰 결과물이 필요하면 편집을 마친 뒤 확대하도록 안내한다.

윤곽을 픽셀 단위로 표시하기 어려울 때는 원본 위에 그린 표시로 수정 의도를 전달할 수도 있다. 화살표나 상자로 대상을 짚고 글로 변경 내용을 설명하면, 모델이 표시한 부위를 고치면서 주변의 조명과 그림자도 장면에 맞게 연결한다.

## 5. 가려진 배경 복원과 편집 가능한 레이어

구글이 소개한 레이어 분해(layer decomposition)는 완성된 한 장의 그림에서 배경과 전경 사물을 따로 꺼내는 기능이다. 장면을 나눠 달라고 요청하면 배경 한 장과 사물별로 주변이 투명한 전경 이미지가 나온다. 모델은 사물에 가려 보이지 않던 배경까지 채워 넣는다. 덕분에 전경의 제품을 옆으로 옮겼을 때 원래 제품이 있던 자리에도 배경이 이어진다.

문구까지 직접 수정하려면 확장형 벡터 그래픽(SVG)으로 결과를 받을 수 있다. 모델은 이름이 붙은 레이어와 픽셀 이미지를 한 파일에 담고, 글자는 내용을 다시 입력하거나 위치를 옮길 수 있는 텍스트로 보존한다. 개발자는 모델을 다시 호출하지 않고도 파일 안에서 문구를 고치거나 제품 이미지를 교체할 수 있다. 응답에는 모든 층을 합친 PNG 미리보기도 함께 들어 있어 편집할 요소들이 한 화면에서 어떻게 보이는지 확인할 수 있다.

## 6. 기본 생성 해상도와 기존 이미지의 확대

구글 클라우드는 모델이 처음부터 그리는 해상도와 이미지를 확대한 뒤의 해상도를 구분한다. 기본 생성은 1K와 2K이며, 작은 글자가 빽빽하거나 표면 질감이 섬세한 그림에는 2K를 권한다. 업샘플링(upsampling)은 방금 생성한 그림뿐 아니라 이미 보유한 저해상도 파일에도 적용되며, 최대 출력 해상도는 8K다.

8K로 확대하려면 입력 이미지가 적어도 약 2K여야 한다. 이보다 작은 원본은 먼저 2K로 키운 뒤 다시 확대한다. 4K처럼 더 큰 이미지도 입력할 수 있지만, 구글은 2K 원본에서 시작할 때 8K 결과의 세부가 가장 선명하다고 설명한다. 8K 무손실 PNG는 파일 하나가 수십 메가바이트에 이를 수 있어, API가 완성된 이미지를 클라우드 저장소에 바로 쓰고 응답에는 파일 주소를 담아 돌려주는 방식도 제공한다.

## 출처와 작성 방식

- 원문: [cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3](https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3)
- 원문을 소개한 뉴스레터: Deep Learning Weekly
- 함께 본 글: [Nano Banana 3](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/) (TLDR AI 소개)
- 함께 본 글: [Introducing Nano Banana 3 and a fresh new image experience in Gemini](https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/) (Deep Learning Weekly 소개)
- 함께 본 글: [Google unveils Nano Banana 3 image model supporting transparency and layers](https://arstechnica.com/ai/2026/12/google-unveils-nano-banana-3-image-model-supporting-transparency-and-layers/) (TLDR 소개)
- 함께 본 글: [Create and edit images in Search with Nano Banana 3, our best image model yet.](https://blog.google/products-and-platforms/products/search/nano-banana-3-search/)
- 그림: 아래에 출처가 적힌 그림은 원문에 실린 그림을 인용한 것이며 저작권은 원저작자에게 있습니다. 출처가 없는 그래프는 원문에 적힌 값으로 직접 그린 것입니다.
- 작성 방식: 직접 만든 뉴스 정리 파이프라인(서재)으로 생성하고 검수한 글입니다. 본문의 수치와 주장은 원문에서 가져온 것입니다.
- 정리 주차: 2026-W50
