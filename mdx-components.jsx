import defaultMdxComponents from "fumadocs-ui/mdx";
import { Children, isValidElement } from "react";
import { Accordion, Accordions } from "fumadocs-ui/components/accordion";
import { GuidePreview, PreviewSteps } from "./lib/guide-preview.jsx";
import { Platform } from "./lib/platform.jsx";
import { CommandExamples } from "./lib/command-examples.jsx";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";

function codeText(children) {
  return Children.toArray(children).map((child) =>
    isValidElement(child) ? codeText(child.props.children) : child
  ).join("");
}

function CodeBlock(props) {
  const text = codeText(props.children).trim();
  if (!props.title && /^\{(?:component|embed)\}\$v/.test(text)) {
    return <CommandExamples lines={[text]} script />;
  }
  const lines = text.split("\n");
  const commands = !props.title && lines.every((line) => /^\/[\w-]+(?:\s|$)/.test(line));
  if (commands) return <CommandExamples lines={lines} />;
  return <defaultMdxComponents.pre {...props} />;
}

export function getMDXComponents(components = {}) {
  return {
    ...defaultMdxComponents,
    img: GuidePreview,
    PreviewSteps,
    Platform,
    pre: CodeBlock,
    Accordion,
    Accordions,
    Step,
    Steps,
    Tab,
    Tabs,
    ...components
  };
}
