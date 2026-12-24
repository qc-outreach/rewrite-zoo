'use strict';
// Redrawn from the authors’ CC BY papers (arXiv:1707.02348, §2 and
// arXiv:1804.10360, Fig. 2). The a/b labels split paired equations on one line.
// Each position is a horizontal track, including any local ancilla on that track.
const booleanArt = [
  {
    id:'cnotcat', paper:'cnotcat', name:'CNOT with ancillas', family:'Reversible', dim:'Bits',
    gates:'CX, SWAP, |1⟩, ⟨1|', full:true, scope:'Partial affine isomorphisms',
    note:'Section 2 gives nine numbered laws for CNOT circuits with computational ancillas. Theorem C.27 identifies this category with partial affine isomorphisms over the two-element field. Input and output widths may differ. CNT.4 and CNT.7 each contain two equations.',
    notation:'Read from left to right. A dot controls the flip ⊕, and a crossing swaps wires. The source |1⟩ supplies a bit. The test ⟨1| consumes a bit and succeeds only on 1. A failed test excludes that input from the domain. I₀ is the empty diagram.',
    page:2, figure:null,
    rules:[
      ['CNT.1','Exchange two bits',2,'CX01 CX10 CX01','W01'],
      ['CNT.2','Cancel a repeated CNOT',2,'CX01 CX01',''],
      ['CNT.3','Commute flips with a common control',3,'CX10 CX12','CX12 CX10'],
      ['CNT.4a','Reprepare a fixed control',2,'>1@0 CX01','>1@0 CX01 <1@0 >1@0',
        'The test on the right always succeeds. A fresh 1 supplies the upper output.'],
      ['CNT.4b','Test the control before the flip',2,'CX01 <1@0','<1@0 >1@0 CX01 <1@0',
        'On the right the first test ends the input wire. A separate source supplies the control.'],
      ['CNT.5','Commute flips with a common target',3,'CX01 CX21','CX21 CX01'],
      ['CNT.6','Close a matching source and test',1,'>1@0 <1@0','#I₀ _@0',
        'A prepared 1 passes the test and leaves no open ports.'],
      ['CNT.7a','A prepared zero disables a flip',3,'>1@0 >1@1 CX01 <1@0 CX12','>1@0 >1@1 CX01 <1@0',
        'The first CNOT changes the middle bit from 1 to 0.'],
      ['CNT.7b','A tested zero disables a flip',3,'>1@0 CX12 CX01 <1@0 <1@1','>1@0 CX01 <1@0 <1@1',
        'For the tests to succeed, the middle input must have been 0.'],
      ['CNT.8','Pass a flip through its control',3,'CX01 CX12 CX01','CX12 CX02'],
      ['CNT.9','Absorb a wire into the empty partial map',3,
        '>1@0 >1@1 CX01 <1@0 <1@1','>1@0 >1@1 CX01 <1@0 <1@1 <1@2 >1@2',
        'The middle test always fails. The lower wire may therefore be cut into a test and an independent preparation.']
    ]
  },
  {
    id:'tofcat', paper:'tofcat', name:'Toffoli with ancillas', family:'Reversible', dim:'Bits',
    gates:'CCX, SWAP, |1⟩, ⟨1|', full:true, scope:'Partial bijections',
    note:'Figure 2 gives 17 numbered laws. Theorem 10.6 identifies TOF with partial bijections between finite bit registers. Ancillas may be prepared and tested, so a circuit can change width or fail on some inputs. TOF.1 and TOF.2 each contain two equations.',
    notation:'A flip ⊕ fires when all its filled controls are 1. The source |b⟩ supplies b and the test ⟨b| consumes it, failing on any other value. Crossings swap wires. Section 4 defines CNOT, zero sources and zero tests using Toffoli and the 1 ancillas. I₀ denotes the empty diagram.',
    page:5, figure:2,
    rules:[
      ['TOF.1a','Fix one incoming control to 1',3,'>1@0 CCX012','>1@0 CX12'],
      ['TOF.1b','Test one outgoing control for 1',3,'CCX012 <1@0','<1@0 CX12'],
      ['TOF.2a','Fix one incoming control to 0',3,'>0@0 CCX012','>0@0'],
      ['TOF.2b','Test one outgoing control for 0',3,'CCX012 <0@0','<0@0'],
      ['TOF.3','Share a target with disjoint controls',5,'CCX012 CCX432','CCX432 CCX012'],
      ['TOF.4','Share one control on different targets',5,'CCX120 CCX234','CCX234 CCX120'],
      ['TOF.5','Share both controls',4,'CCX120 CCX123','CCX123 CCX120'],
      ['TOF.6','Share a control and the target',4,'CCX023 CCX123','CCX123 CCX023'],
      ['TOF.7','Combine two tests into one',3,
        '>1@2 CX02 <0@2 >1@2 CX12 <0@2','>1@2 CCX012 <0@2',
        'The two lower ancillas on the left are separate. Both tests succeed precisely when both upper inputs are 1.'],
      ['TOF.8','Absorb a wire into a failed test',2,'>1@0 <0@0','>1@0 <0@0 <1@1 >1@1',
        'The upper test always fails. Replacing the lower wire by a test and a separate source leaves the domain empty.'],
      ['TOF.9','Close a matching source and test',1,'>1@0 <1@0','#I₀ _@0',
        'The test succeeds with no open ports left.'],
      ['TOF.10','Cancel a repeated Toffoli',3,'CCX012 CCX012',''],
      ['TOF.11','Conjugate a Toffoli on the upper three wires',4,'CCX123 CCX012 CCX123','CCX013 CCX012'],
      ['TOF.12','Conjugate a Toffoli by CNOT',4,'CX01 CCX123 CX01','CCX023 CCX123'],
      ['TOF.13','Conjugate a Toffoli on the lower three wires',4,'CCX012 CCX123 CCX012','CCX013 CCX123'],
      ['TOF.14','Conjugate CNOT by a Toffoli',4,'CCX012 CX23 CCX012','CCX013 CX23'],
      ['TOF.15','Exchange two bits with three CNOTs',2,'CX01 CX10 CX01','W01'],
      ['TOF.16','Exchange the two controls',3,'CCX012','W01 CCX012 W01'],
      ['TOF.17','Exchange controls of a three-controlled flip',5,
        '>0@2 CCX012 CCX234 CCX012 <0@2','W13 >0@2 CCX012 CCX234 CCX012 <0@2 W13',
        'The middle track starts and ends at 0. The crossings exchange the second and third external controls around that local ancilla.']
    ]
  }
];
