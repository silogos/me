// Small scenes that act out each story. motion.js plays them with the scroll;
// without it they show their last frame. Decorative: the text beside them says the same.
function Payments() {
  return (
    <div className="art payments" aria-hidden="true">
      <div className="card">
        <i />
        <span>•••• •••• •••• ••••</span>
      </div>
      <ul>
        <li className="failed">
          Card payment <b>Failed</b>
        </li>
        {[1, 2, 3].map(n => (
          <li className="paid" key={n}>
            Card payment <b>Paid</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Assistant() {
  return (
    <div className="art assistant" aria-hidden="true">
      <p className="ask">Write a test for this form</p>
      <div className="answer">
        {[62, 88, 74, 92, 48].map(width => (
          <i key={width} style={{ width: `${width}%` }} />
        ))}
      </div>
      <p className="ask">Now explain it to the team</p>
      <div className="answer">
        {[90, 66].map(width => (
          <i key={width} style={{ width: `${width}%` }} />
        ))}
      </div>
    </div>
  );
}

function Board() {
  return (
    <div className="art board" aria-hidden="true">
      {['To do', 'Doing', 'Done'].map(name => (
        <b key={name}>{name}</b>
      ))}
      {/* The column each card ends up in */}
      {[3, 3, 3, 2].map((column, row) => (
        <i key={row} data-column={column} style={{ gridArea: `${row + 2} / ${column}` }} />
      ))}
    </div>
  );
}

export const scenes = { payments: Payments, assistant: Assistant, board: Board };
