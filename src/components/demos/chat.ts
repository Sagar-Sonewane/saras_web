import gsap from 'gsap';
import type { ServicesDemoContent } from '../../content/site';
import type { DemoInstance } from './typingBrowser';

export function createChatDemo(
  data: ServicesDemoContent['chat'],
  badge: string,
  reducedMotion: boolean,
): DemoInstance {
  const root = document.createElement('div');
  root.className = 'demo-frame demo-chat';

  const bar = document.createElement('div');
  bar.className = 'demo-frame__bar';
  const dots = document.createElement('span');
  dots.className = 'demo-frame__dots';
  dots.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i += 1) {
    dots.append(document.createElement('span'));
  }
  const statusEl = document.createElement('span');
  statusEl.className = 'demo-chat__status';
  const mintDot = document.createElement('span');
  mintDot.className = 'demo-mint-dot';
  mintDot.setAttribute('aria-hidden', 'true');
  statusEl.append(mintDot, document.createTextNode(data.status));

  const tag = document.createElement('span');
  tag.className = 'demo-frame__badge';
  tag.textContent = badge;
  bar.append(dots, statusEl, tag);

  const thread = document.createElement('div');
  thread.className = 'demo-chat__thread';

  const userBubble = document.createElement('div');
  userBubble.className = 'demo-chat__bubble demo-chat__bubble--user';
  userBubble.textContent = data.userMessage;

  const botBubble = document.createElement('div');
  botBubble.className = 'demo-chat__bubble demo-chat__bubble--bot';
  botBubble.textContent = data.botMessage;

  thread.append(userBubble, botBubble);
  root.append(bar, thread);

  let tl: gsap.core.Timeline | null = null;

  const play = (): void => {
    tl?.kill();
    if (reducedMotion) {
      gsap.set([userBubble, botBubble], { clearProps: 'opacity,transform' });
      return;
    }

    gsap.set([userBubble, botBubble], { opacity: 0, y: 10 });
    tl = gsap.timeline();
    tl.to(userBubble, {
      opacity: 1,
      y: 0,
      duration: 0.35,
      ease: 'expo.out',
    }).to(
      botBubble,
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: 'expo.out',
      },
      '+=0.2',
    );
  };

  return {
    element: root,
    play,
    destroy: () => {
      tl?.kill();
      tl = null;
    },
  };
}
