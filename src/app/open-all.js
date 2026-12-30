'use client';

import { useState } from 'react';

export default function OpenAll() {
  const [open, setOpen] = useState(false);
  const toggle = event => {
    event.currentTarget
      .closest('.career')
      .querySelectorAll('details')
      .forEach((job, index) => {
        job.open = !open || index === 0;
      });
    setOpen(!open);
  };

  return (
    <button className="toggle" type="button" onClick={toggle}>
      {open ? 'Close the details' : 'Open every role'}
    </button>
  );
}
