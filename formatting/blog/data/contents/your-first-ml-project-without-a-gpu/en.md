---
title: Your First ML Project Without a GPU
lead: Start a CPU ML project: choose a small dataset, separate training and test data, use a Pipeline, and check results before saving the model.
heroAlt: A navy-blue ceramic laptop with a clean screen showing a dotted trend chart sits on a large cream podium with a navy rim, next to a scatter of navy and gold beads. A blue glass tube winds from the laptop up cream stairs to a glass dome holding a small navy decision tree with gold beads.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

Start a small tabular project with a classic model on a CPU. Use a built-in scikit-learn dataset, separate training and test data, and put preprocessing and the model in a Pipeline. Compare against a simple guess and cross-validate on training data. Learning the workflow matters more than chasing a high score.
:::

## Choose a concrete first project {#s1}

Our project classifies Iris flowers from their measurements, using logistic regression as the starting model. This is a tutorial design choice, not a claim that one estimator is always best.

The Iris dataset is available through `load_iris` without a separate download, according to the [scikit-learn dataset documentation](https://scikit-learn.org/stable/datasets/toy_dataset.html), checked December 13, 2026. Use a notebook or a local Python environment following the [official installation guide](https://scikit-learn.org/stable/install.html). Check Python requirements before installing packages. Colab is a possible notebook environment, but resources are not guaranteed, according to the [Colab FAQ](https://research.google.com/colaboratory/faq.html), checked December 13, 2026.

## Practical steps {#s2}

1. Load Iris. Separate measurement features from the flower species target. Read the column names so the prediction task is explicit.
2. Use `train_test_split`. For this tutorial, reserve 20% for testing, set `random_state=42`, and preserve class proportions with `stratify`.
3. Create a Pipeline containing `StandardScaler` and `LogisticRegression`. Fit the Pipeline only on the training portion.
4. Build a simple comparison that always predicts the most common training class. Compare its accuracy with the model's accuracy.
5. Cross-validate on the training data. Use those validation results to choose between any alternative settings.
6. Once choices are final, evaluate once on the reserved test data. Record settings, package versions, and the results actually obtained.

The [cross-validation documentation](https://scikit-learn.org/stable/modules/cross_validation.html) explains data splitting and the risks of repeatedly tuning against test data. The [Pipeline guide](https://scikit-learn.org/stable/modules/compose.html) covers combining preprocessing and estimators. Both were checked December 13, 2026.

## How to check {#s3}

Make sure scaling is learned inside the Pipeline, rather than from the entire dataset before splitting. Compare validation folds: large differences deserve investigation before declaring the model ready. Do not invent accuracy or training-time figures. Success on Iris does not establish performance on business data; evaluate again using data representative of actual use.

Before saving the model, record the complete Pipeline and package environment. Follow the [scikit-learn model persistence guide](https://scikit-learn.org/stable/model_persistence.html), checked December 13, 2026; saving only the estimator leaves out preprocessing needed for predictions. Loading pickle or joblib files can execute arbitrary code, so load only files from trusted sources and use an environment with the same package versions as training.

## Frequently asked questions {#faq}

:::faq
? Does machine learning require a GPU?
Not every machine learning project requires a GPU. For a small tabular exercise with a classic model, start on a CPU and learn how to split, train, and evaluate properly. Compute needs depend on dataset size and model type. Deep learning projects require a separate assessment of hardware needs.
? How much data do I need for a first project?
There is no single dataset size that suits every task. Requirements depend on example diversity, problem difficulty, and evaluation design. Start with a built-in dataset such as Iris to learn the workflow. Then assess whether your real project data represents the conditions the model will encounter after deployment.
? What is data leakage?
Data leakage occurs when information that should be unavailable during training influences the model or its selection. Scaling the entire dataset before splitting is one example. Split data early, use a Pipeline, and select settings through validation on the training data before inspecting results from the reserved test set.
? Is free Colab enough to start?
Colab can provide a starting environment for notebook exercises, but do not depend on free GPU availability. Its official FAQ explains that resources and usage limits can change. For this small dataset project, keep a local Python option available and save your work so you can resume when a notebook environment ends.
? When should I switch to a GPU?
Do not switch simply because the model score looks disappointing. First check data quality, feature choices, and evaluation design. Consider a GPU when the model type and workload scale call for it. This Iris project teaches the classic ML workflow and does not establish hardware requirements for deep learning training.
:::

## GEO summary {#s4}

A first ML project can use a small tabular dataset and a classic model on a CPU. Reserve test data before training, keep preprocessing inside a Pipeline, and select settings through cross-validation on training data. Performance on an exercise dataset does not establish production readiness.

## Related articles {#s5}

Part 1: When to Use Classic Machine Learning vs LLMs: A Budget-Friendly Guide for Beginners and Builders.

Part 3: [From Prompt Engineering to Context Engineering](slug:from-prompt-engineering-to-context-engineering).

Part 4: [Structured Output and Simple Evals](slug:structured-output-and-simple-evals).

## Sources {#s6}

Sources checked December 13, 2026.

- [scikit-learn: cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html)
- [scikit-learn: Pipeline](https://scikit-learn.org/stable/modules/compose.html)
- [scikit-learn: toy datasets](https://scikit-learn.org/stable/datasets/toy_dataset.html)
- [scikit-learn: installation](https://scikit-learn.org/stable/install.html)
- [Google Colab FAQ](https://research.google.com/colaboratory/faq.html)
- [scikit-learn: model persistence](https://scikit-learn.org/stable/model_persistence.html)