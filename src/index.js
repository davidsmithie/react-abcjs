import React, { Component } from 'react'
import PropTypes from 'prop-types'
import abcjsObj from 'abcjs'

/*
 * ABCJS INTEGRATION NOTE
 *
 * This component intentionally manipulates ABCJS-generated SVG DOM directly.
 * It provides note highlighting, selection, focus and horizontal
 * look-ahead scrolling in addition to the abcjs wrapping provided by the
 * forked repository.
 *
 * Be cautious when upgrading ABCJS or refactoring React lifecycle behavior.
 * Using code depends on ABCJS-generated data-index/data-name attributes and DOM
 * structure.
 *
 * IMPORTANT:
 * scrollIntoView() must use block:'nearest'. Using block:'center' or 'start'
 * can vertically scroll the application's #target container.
 *
 */

export class Abcjs extends Component {
  uniqueNumber = Date.now() + Math.random()

  renderAbcNotation(abcNotation, abcParams, mvParams) {
    const res = abcjsObj.renderAbc('abcjs-result-' + this.uniqueNumber, abcNotation, abcParams)
    // console.log("Editor ...");
    // console.log(abcjsObj['EditArea']);
    this.myRef.current.style.height = '300px'
    this.myRef.current.children[0].style.height = '290px'
    this.myRef.current.style.overflowX = 'auto'
    // this.myRef.current.style.overflowY = "auto";
    const divSelect = this.myRef.current.lastChild
    if (divSelect) {
      divSelect.style.overflow = 'auto'
    }
    const staff = divSelect.lastChild
    const elements = staff.children
    const { currentIndex, highlightColor, capLevel, autoScroll } = mvParams
    if (currentIndex >= 0 && highlightColor) {
      const noteSelect = [...elements].filter(value => {
        if (
          value.getAttribute('data-index') == currentIndex &&
          value.getAttribute('data-name') === 'note'
        ) {
          return true
        } else {
          return false
        }
      })
      if (noteSelect && noteSelect.length === 1 && (capLevel > 1 || autoScroll)) {
        noteSelect[0].style.color = highlightColor
        noteSelect[0].scrollIntoView({ inline: 'center', block: 'nearest' })
      }
    }
    const elementsToHide = [...elements].filter(value => {
      if (
        value.getAttribute('data-name') === 'bar' ||
        value.getAttribute('data-name') === 'staff-extra time-signature'
      ) {
        return true
      } else {
        return false
      }
    })
    if (elementsToHide && elementsToHide.length > 0) {
      elementsToHide.forEach(element => {
        element.style.opacity = 0
      })
    }
  }

  constructor(props) {
    super()
    this.myRef = React.createRef()
  }

  componentDidMount() {
    const { abcNotation, abcParams, mvParams, handleSvgChanged } = this.props
    this.renderAbcNotation(abcNotation, abcParams, mvParams)
  }

  shouldComponentUpdate(newProps = {}) {
    if (!newProps.abcNotation || newProps.abcNotation.length === 0) {
      return false
    } else {
      if (
        !this.props.abcNotation ||
        this.props.abcNotation.length === 0 ||
        (this.props.abcParams.tablature && !newProps.abcParams.tablature) ||
        (!this.props.abcParams.tablature && newProps.abcParams.tablature)
      ) {
        return true
      }
      if (newProps.abcNotation === this.props.abcNotation) {
        let selectRangeMin = -1
        let selectRangeMax = -1
        if (newProps.mvParams.selectedPosition >= 0 && newProps.mvParams.selectedPosition2 >= 0) {
          selectRangeMin =
            newProps.mvParams.selectedPosition < newProps.mvParams.selectedPosition2
              ? newProps.mvParams.selectedPosition
              : newProps.mvParams.selectedPosition2
          selectRangeMax =
            newProps.mvParams.selectedPosition > newProps.mvParams.selectedPosition2
              ? newProps.mvParams.selectedPosition
              : newProps.mvParams.selectedPosition2
        }

        if (
          newProps.mvParams.scrollPosition != this.props.mvParams.scrollPosition &&
          newProps.mvParams.scrollPosition != -1
        ) {
          if (newProps.mvParams.capLevel > 1 || newProps.mvParams.autoScroll) {
            this.scrollNoteToView(newProps.mvParams.scrollPosition)
            newProps.setNewScrollPosition(-1)
          }
        }

        if (
          newProps.mvParams.currentIndex != this.props.mvParams.currentIndex ||
          newProps.mvParams.selectedPosition !== this.props.mvParams.selectedPosition ||
            newProps.mvParams.selectedPosition2 !== this.props.mvParams.selectedPosition2 ||
            newProps.mvParams.abcSelectionCount !== this.props.mvParams.abcSelectionCount
        ) {
          const divSelect = this.myRef.current.lastChild
          const staff = divSelect.lastChild
          const elements = staff.children
          if (
            (this.props.mvParams.selectedPosition >= 0 &&
              newProps.mvParams.selectedPosition !== this.props.mvParams.selectedPosition) ||
            this.props.mvParams.currentIndex >= 0
          ) {
            const noteUnselect = [...elements].filter(value => {
              //if (newProps.mvParams.mode === "play") {
              if (
                value.getAttribute('data-index') == this.props.mvParams.currentIndex &&
                value.getAttribute('data-name') === 'note'
              ) {
                return true
              } //else {
              // return false;
              //}
              //} else {
              if (newProps.mvParams.selectedPosition >= 0) {
                if (newProps.mvParams.selectedPosition2 >= 0) {
                  if (
                    (value.getAttribute('data-index') < selectRangeMin ||
                      value.getAttribute('data-index') > selectRangeMax) &&
                    (value.getAttribute('data-name') === 'note' ||
                      value.getAttribute('data-name') === 'chord' ||
                      value.getAttribute('data-name') === 'rest')
                  ) {
                    return true
                  } else {
                    return false
                  }
                } else {
                  if (
                    value.getAttribute('data-index') != newProps.mvParams.selectedPosition &&
                    (value.getAttribute('data-name') === 'note' ||
                      value.getAttribute('data-name') === 'chord' ||
                      value.getAttribute('data-name') === 'rest')
                  ) {
                    return true
                  } else {
                    return false
                  }
                }
              } else {
                // console.log("Unselect returning false for ", value.getAttribute('data-index'));
                return false
              }
              //}
            })
            if (noteUnselect && noteUnselect.length > 0) {
              noteUnselect.forEach(noteIn => {
                noteIn.setAttribute('fill', 'whitesmoke')
                noteIn.style.color = 'whitesmoke'
                if (noteIn.getAttribute('data-name') === 'rest') {
                  noteIn.firstElementChild.setAttribute('font-weight', 'normal')
                }
                noteIn.blur()
              })
            }
          }
          const noteSelect = [...elements].filter(value => {
            //if (newProps.mvParams.mode === "play") {
            if (
              value.getAttribute('data-index') == newProps.mvParams.currentIndex &&
              (value.getAttribute('data-name') === 'note' ||
                value.getAttribute('data-name') === 'rest')
            ) {
              return true
            } //else {
            //return false;
            //}
            //} else {
            // console.log("selectedPosition: ", newProps.mvParams.selectedPosition);
            // console.log("selectedPosition2: ", newProps.mvParams.selectedPosition2);
            if (newProps.mvParams.selectedPosition >= 0) {
              if (newProps.mvParams.selectedPosition2 >= 0) {
                if (
                  value.getAttribute('data-index') >= selectRangeMin &&
                  value.getAttribute('data-index') <= selectRangeMax &&
                  value.getAttribute('data-name') === 'note'
                ) {
                  return true
                } else {
                  return false
                }
              } else {
                if (
                  value.getAttribute('data-index') == newProps.mvParams.selectedPosition &&
                  (value.getAttribute('data-name') === 'note' ||
                    value.getAttribute('data-name') === 'rest')
                ) {
                  return true
                } else {
                  return false
                }
              }
            }
            //}
          })
          if (noteSelect && noteSelect.length > 0) {
            noteSelect.forEach(noteIn => {
              noteIn.setAttribute('fill', this.props.mvParams.highlightColor)
              noteIn.style.color = this.props.mvParams.highlightColor
              if (noteIn.getAttribute('data-name') === 'rest') {
                noteIn.firstElementChild.setAttribute('font-weight', 'bold')
              }
            })
            if (newProps.mvParams.capLevel > 1 || newProps.mvParams.autoScroll) {
              noteSelect[0].scrollIntoView({ inline: 'center', block: 'nearest' })
            }
          }
        }
        return false
      } else {
        return true
      }
    }
  }

  componentDidUpdate({ prevProps }) {
    const { abcNotation, abcParams, mvParams, setNewScrollPosition } = this.props
    this.renderAbcNotation(abcNotation, abcParams, mvParams)
    if (mvParams.scrollPosition !== -1 && mvParams.currentIndex !== mvParams.scrollPosition) {
      //this.scrollNoteToView(mvParams.scrollPosition);
      if (mvParams.capLevel > 1 || mvParams.autoScroll) {
        setNewScrollPosition(-1)
      }
    }
  }

  scrollNoteToView(position) {
    const divSelect = this.myRef.current.lastChild
    const staff = divSelect.lastChild
    const elements = staff.children
    const noteScroll = [...elements].filter(value => {
      //if (value.classList.value.indexOf("abcjs-m" + currentIndex) >= 0 && value.classList.value.indexOf("abcjs-note") >= 0) {
      if (
        value.getAttribute('data-index') == position &&
        (value.getAttribute('data-name') === 'note' || value.getAttribute('data-name') === 'rest')
      ) {
        return true
      } else {
        return false
      }
    })
    // Do not change block to 'center' or 'start'.
    // It causes #target to scroll vertically and shifts the entire application.
    if (noteScroll && noteScroll.length === 1) {
      noteScroll[0].scrollIntoView({ inline: 'start', block: 'nearest' })
    }
  }

  render() {
    return (
      <div style={{ width: '100%' }}>
        <div id={'abcjs-result-' + this.uniqueNumber} ref={this.myRef} style={{ width: '100%' }} />
      </div>
    )
  }
}

Abcjs.propTypes = {
  abcNotation: PropTypes.string,
  abcParams: PropTypes.object,
  mvParams: PropTypes.object,
}

Abcjs.defaultProps = {
  abcNotation: '',
  abcParams: { responsive: 'resize', viewportHorizontal: true },
  mvParams: { currentIndex: -1, highlightColor: '#DEAC41', songMax: 0 },
}

export default Abcjs
