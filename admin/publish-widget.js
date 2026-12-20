(function () {
  var PublishControl = createClass({
    render: function () {
      var published = this.props.value === true;
      var onChange = this.props.onChange;
      var buttonStyle = function (selected) {
        return {
          border: '1px solid ' + (selected ? '#111' : '#bbb'),
          borderRadius: '5px',
          background: selected ? '#111' : '#fff',
          color: selected ? '#fff' : '#222',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '600',
          marginRight: '10px',
          padding: '12px 18px'
        };
      };
      return h('div', { id: this.props.forID, className: this.props.classNameWrapper },
        h('div', { role: 'group', 'aria-label': 'Publication choice' },
          h('button', { type: 'button', 'aria-pressed': !published, style: buttonStyle(!published), onClick: function () { onChange(false); } }, 'Keep as draft'),
          h('button', { type: 'button', 'aria-pressed': published, style: buttonStyle(published), onClick: function () { onChange(true); } }, 'Publish when saved')
        ),
        h('p', { style: { color: '#555', fontSize: '13px', marginTop: '10px' } },
          published ? 'Ready to publish. Press Save to make this post public after the site rebuilds.' :
            'This post is a draft. Press Save to keep it private.')
      );
    }
  });
  CMS.registerWidget('publish_action', PublishControl);
})();
