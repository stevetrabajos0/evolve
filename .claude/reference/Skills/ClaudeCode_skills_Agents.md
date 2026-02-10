The Power and Simplicity of Skills
0:00
It hasn't been that long since Anthropic
0:02
released skills to the world and it is
0:04
one of the most important advancements
0:06
in AI recently. And honestly, one of the
0:10
biggest reasons it is so important is
0:12
because of how beautifully simple it is
0:14
and that is the motto of anthropic. The
0:17
simpler the better. We see this looking
0:18
at Claude code as well. I mean, when you
0:21
get into how skills work and the idea of
0:23
progressive disclosure that we'll get
0:25
into, you can't help but thinking to
0:27
yourself, why in the world was skills
0:29
not commonplace ever since generative AI
0:32
was a thing? And people have been
0:34
building their own version of skills
0:35
before anthropic popularized it. It's
0:38
super easy to incorporate the idea of
0:41
skills and progressive disclosure into
0:43
any AI agent or tool that you want. And
0:46
that, my friend, is what I'm going to
0:47
show you how to do today. Because here's
0:49
the thing, and a lot of people don't
0:50
realize this. We are not limited to the
0:53
clawed ecosystem to take advantage of
0:55
skills. Anthropic does get a lot of
0:57
credit for popularizing the idea, and
0:59
we'll get into some of their best
1:00
practices for creating skills as well.
1:02
But this really is a universal concept.
1:04
It's all about strategizing how we can
1:07
allow the agent to discover context and
1:09
capabilities as it needs it to be more
1:12
flexible and context efficient as
1:14
opposed to something like an MCP server
1:16
or super long global rules where you're
1:18
just dumping a bunch of context into the
1:19
LLM right away and completely
1:21
overwhelming it. So, as much as I really
1:24
appreciate the anthropic ecosystem like
1:26
Claude Desktop and Claude Code, we don't
1:29
always want to be limited to these
1:31
platforms because a lot of the time you
1:33
want to build skills into your own
1:34
workflows or AI agents. You want to use
1:36
different large language models, maybe
1:38
even local AI. There's so many reasons
1:40
to incorporate skills into our own
1:43
systems and really build it out for
1:44
oursel. And that's what I'm going to
1:45
show you how to do. We're going to take
1:47
all of the concepts from Enthropics
1:49
version of skills and we're going to map
1:51
it into our own AI agent with the system
1:54
prompts and the tools we give it. And
1:55
it's beautifully simple, right? Simple
1:58
but powerful. And so this is only going
2:00
to take like 10 to 15 minutes. And then
2:02
you'll know after that exactly how to
2:04
build this kind of thing into your own
2:06
systems. And I've got a template for you
2:07
of course as well. All right. So there's
2:09
three things I want to cover with you in
2:10
the next 15 minutes. It's going to be
2:12
super valuepacked. So, first we need to
2:14
get into at a high level how skills work
2:16
and why they're so powerful, even if
2:18
you've used them before. Going over this
2:20
is going to be really valuable. Then
2:22
we'll get into the template that I have
2:24
for you. This is a GitHub repo that of
2:26
course I will have linked in the
2:27
description. And so, this is a
2:29
demonstration using Pyantic AI as my
2:31
agent framework, how we can build our
2:33
own idea of skills into any framework
2:36
that we want. And so I'll go over how
2:37
I'm building this with Pantic AI, but
2:40
the concept here is going to work no
2:41
matter what tool you end up using like
2:43
Langchain, Crew AI, Eggno, no framework
2:45
at all, literally anything that you
2:47
want. And then just as an opportunity
2:50
here to show you how far we can take our
2:52
custom agents, I also want to get into
2:54
evals and observability. So how can we
2:57
make sure our agent is really following
2:59
all the instructions and capabilities
3:01
that we give it? And so in our case
3:02
right here, that it's truly leveraging
3:04
the skills that we give. And so I'll get
3:06
into that at the end just as a bonus on
3:08
top of everything showing you how to
3:10
build skills for yourself. All right, so
3:12
now let's go over a really really quick
Masterclass on Skills (+ Claude Guide)
3:14
master class on skills, what they are,
3:16
why they are so important. So Anthropic
3:18
has this article that I'll link to in
3:20
the description, a really good guide,
3:22
and they cover best practices for
3:24
building skills that we'll talk about in
3:26
a little bit. And so the problem skills
3:29
are solving. We want to give our agent a
3:32
lot of different capabilities to
3:33
supercharge them, but we don't want to
3:35
overwhelm their context window. Agents
3:38
are very prone to being overwhelmed when
3:41
we give them a lot of information
3:42
through our tools, conversation history,
3:45
the system prompt, everything goes in
3:46
the window. And so other methods like
3:49
MCP servers, the problem there is we're
3:51
giving a ton of tools up front to the
3:53
agent even if it never needs to use them
3:55
in a specific conversation. That is bad.
3:58
And so with skills, the best way to
4:00
explain it is to go to a diagram here in
4:02
the article. And I also of course have
4:05
it blown up in another tab right here.
4:07
So the beautifully simple power of
4:09
skills is the idea of progressive
4:11
disclosure. Instead of giving all the
4:13
tools up front to our agent like MCP
4:15
servers, we are allowing our agent to
4:18
discover the capabilities over time as
4:20
it actually needs them. And so the only
4:22
thing we're giving to the agent right
4:24
away in the system prompt or you can
4:26
think of it like the global rules is the
4:28
description of the capability or the
4:30
skill. And so in this case as an example
4:32
we have a PDF processing skill. So we're
4:34
just telling the agent, hey you have
4:36
this capability if you need it. If the
4:39
user actually asks you to do something
4:40
with PDFs and then if the agent receives
4:44
that kind of request and it wants to
4:45
leverage the capability then it'll read
4:47
the skill.md. So the skill.md this is
4:51
the main file that drives any skill that
4:53
you'll see from anthropic and all the
4:55
ones that we'll go over with our custom
4:57
implementation here. And so this has the
5:00
full instructions for the capability.
5:02
Now it's starting to load in the
5:04
context. It's the second layer of
5:06
progressive disclosure, right? Like the
5:08
description is layer 1. This is layer
5:10
two. And then there are some other
5:12
documents oftentimes that the skill.md
5:14
will reference. This is the third layer
5:16
of progressive disclosure because we can
5:18
load in even more context. If you want
5:20
to get even more specific about
5:22
something with PDFs, for example, like
5:24
we have this extra set of instructions
5:27
for if we need to fill out some form,
5:29
some PDF form, right? Like not all the
5:32
time we're working with PDFs do we care
5:33
about this, but sometimes we do. So,
5:35
we're just discovering more and more
5:37
context over time as we actually need it
5:39
for the task at hand. And that saves the
5:42
LLM from being overwhelmed because if it
5:44
had all these documents and a dozen
5:46
other skills loaded all at once, it
5:48
would be tens of thousands of tokens
5:49
just to tell it right away all the
5:50
different capabilities that it has and
5:52
it probably only has to use one or two
The Strategy - Build Skills into ANY AI Agent
5:54
of them in a single conversation. All
5:56
right, so with that explanation, I want
5:58
to now get into the template and exactly
6:00
how we are translating the ideas from
6:02
anthropic into our own agent
6:04
implementation. And again, I'm using
6:06
paidantic AI because it is my favorite
6:08
AI or agent framework. It has been for
6:10
over a year now. And so starting off, we
6:13
have the YAML front matter description,
6:15
which by the way, as far as best
6:17
practice goes, it's good to have this be
6:20
somewhere between 50 and 100 words. You
6:22
don't want to load in too much right
6:24
away, right? That defeats the purpose of
6:26
skill. So you want to be pretty short,
6:28
but at least descriptive enough so the
6:29
agent knows when it should leverage a
6:31
capability. So usually the skill is, you
6:33
know, something around 5% of the total
6:36
context of the skill. That's all you're
6:37
loading up front. Obviously, this is a
6:39
very very rough estimate. And so when we
6:42
think about our description here,
6:44
essentially every single skill that we
6:46
want our agent to have access to, we
6:49
need it to have the description and the
6:51
path to the skill in the system prompt.
6:54
And so we're going to be taking
6:56
advantage of what is called a dynamic
6:58
system prompt. We have our static
6:59
content, the main instructions for our
7:01
agent that doesn't really change. But
7:03
then also, we're going to collect the
7:06
descriptions from all YAML front
7:08
matters, all of our skill.mds, and we're
7:11
going to put that in our system prompt.
7:13
And I'll even get into the code just a
7:15
little bit with you and show you how
7:16
that works after we go through this
7:18
diagram here. And then we have our
7:20
skill.md, the main instructions for the
7:23
capability. And as far as best practices
7:25
go, usually you want this between 300
7:27
and 500 lines long. Now, obviously that
7:29
varies a ton depending on the
7:31
complexity. It could be a lot shorter as
7:33
well, but usually around 30% of the
7:35
total context for the skill if you have
7:37
a lot of reference files. Sometimes you
7:39
don't even need this third layer, by the
7:41
way, if the capability is simple enough.
7:43
But anyway, as far as how this
7:45
translates to our own system, our own
7:47
agent, we just need a simple tool.
7:50
Typically, this load skill tool is going
7:52
to take a path to the skill.md. And so,
7:55
the agent can invoke that. It can give
7:56
the path which should be in the system
7:58
prompt. And then we're just going to
8:00
take the skill.md and return that as the
8:03
tool response. And so now that is
8:05
included in the context for the agent
8:07
because every single time we call a
8:09
tool, whatever it returns is now in the
8:11
short-term memory for the agent. It is
8:13
that simple. So remember, system prompt
8:15
has the description and the path to the
8:18
skill. So it has all the context it
8:20
needs to know when it should leverage
8:21
the skill and then what parameter to
8:23
pass in as far as the path so it reads
8:26
that file. And then in the skill.md we
8:28
might also have references to our
8:31
reference files the third layer
8:32
progressive disclosure the scripts and
8:34
markdowns to read and leverage to take
8:36
the capabilities even further. And so I
8:39
have a second tool in my system for this
8:41
to read a reference document. And so you
8:43
just give as the parameters here the
8:45
skill and then the path to that
8:47
secondary file that you want to
8:50
leverage. And so this is where you have
8:52
unlimited depth. I mean you could have a
8:54
fourth layer progressive disclosure if
8:56
you want but that probably gets way too
8:58
complicated. So the rest of your skill
9:00
will just live in these files. And I
9:03
could combine these tools together. They
9:04
work very similarly because it's mainly
9:06
just to read a certain file. But in my
9:09
experience from the testing I've done,
9:10
it's helpful to the agent to know this
9:12
distinguishment. Like this is the main
9:14
instruction set for your capability. And
9:17
that's it. I told you it would be
9:18
simple. And I'll also show you the code
9:20
for the Pantic AI agent in a little bit
9:22
after a demo. All these different skills
9:25
that I have incorporated into the
9:27
template that I have for you. There's
9:29
quite a bit. Like you could extend this
9:31
to dozens and dozens and dozens and the
9:33
agent would still work well because
9:35
there's just that little bit of context
9:37
taken up front for each of the
Live Demo of my Pydantic AI Skills Agent
9:39
capabilities. All right, so I have my
9:41
custom Pantic AI skills agent loaded up
9:43
here in the terminal. This is my
9:46
playground to test out all the different
9:47
skills that I have incorporated. And I
9:50
can just drop any skills that I want
9:52
into a skills folder just like you can
9:54
with Claude Code. And so this is using
9:57
the template that I'll link to in the
9:58
description. I've got instructions here
10:01
explaining how the skills work and a
10:03
quick start. Very, very easy to get this
10:05
up and running. Feel free to use this as
10:07
a resource. Give it to your AI coding
10:09
assistant if you want to incorporate
10:11
this all for yourself. I also use the
10:13
idea of a tool set in Pinantic AI. So,
10:15
you should be able to pull that out and
10:17
add skills into your own agent very
10:19
easily. Yeah, go ahead and take a look
10:21
at this. So, when I start the terminal,
10:23
it is reading all of the skill.md files
10:26
in my skill folder. It is loading all
10:29
these skills and so I can use any one of
10:31
them now. So for example, I can say help
10:33
me find a good dinner dish with chicken.
10:36
So it's going to use the recipe finder
10:38
and I have all the logs here on purpose
10:40
just so we have visibility into what's
10:42
going on. So you can see it really is
10:43
using the tool because we're loading the
10:46
skill recipe finder. And then from that
10:49
we have instructions to understand how
10:51
to leverage some kind of API that this
10:54
capability gives us. And so now it's
10:56
making that request to help get me get
10:59
some recipes that have chicken in it.
11:01
And take a look at that. I found lots of
11:03
delicious chicken options for you. And
11:05
wow. Okay, now I'm hungry. All right.
11:07
But anyway, now I can say like what is
11:09
the weather in uh Tokyo, Japan right
11:12
now. And so we'll see here that it's
11:14
going to leverage another skill. So
11:16
there we go. It's loading the weather
11:18
tool. And then it's going to make an API
11:21
request. And the only reason it knows
11:22
how to do this is because of the
11:24
instructions that we have here. And I
11:26
could even tell it to like uh load the
11:28
ref document for the weather skill
11:32
because there's the third layer
11:34
progressive disclosure if it needs more
11:35
information. I have this API reference.
11:38
So it can make more complicated
11:39
requests. And so that's a little bit
11:41
forced there, but I'm just trying to
11:42
show you an example of the third layer
11:44
of progressive disclosure as well. So
11:47
really, really cool. And the important
11:48
thing here is that based on our
11:50
conversation with the agent, we probably
11:52
only need to leverage one or two of
11:53
these at a time. I chose different
11:56
skills that are very different from each
11:58
other on purpose here to drive home the
12:01
point that like most of the time we
12:02
don't need all of this. So if we had an
12:04
MCP server for every single one of
12:05
these, we would just be overwhelming our
12:07
LLM for no reason. Okay. So now I want
High Level Code Dive - How it Works
12:10
to get into the code a little bit with
12:11
you to show how things are working under
12:14
the hood. And even if you're not super
12:16
technical, I'm going to keep this high
12:17
level. I'm just going to show you how
12:19
we're able to leverage this agent, how
12:21
you can use this for yourself. So, first
12:23
of all, in the readme here, I've got
12:25
instructions to set everything up. And
12:27
you can change this in your environment
12:29
variables. One of the things you can
12:30
specify is the directory where it
12:32
searches to load all the skills
12:34
dynamically into your agent. And so just
12:36
to keep things as similar to the
12:38
anthropic implementation as possible, I
12:41
have the skills directory just called
12:43
skills just like you have in cloud code
12:45
for example. And so there's a folder in
12:47
here for every single one of the skills
12:49
that we have. This looks just like the
12:51
anthropic skills where we have a
12:52
skill.md. This is our YAML front matter.
12:56
This is the description that's loaded
12:57
into the agent up front. I'll show you
12:59
how that works with the dynamic system
13:00
prompt. So the agent knows like, okay,
13:02
if I want to use a weather API, let me
13:04
read this entire skill. MD file so I can
13:07
use the API and I know how to do so. And
13:10
then the third layer of progressive
13:11
disclosure is optional, but for a lot of
13:13
these, we have the reference folder for
13:15
code review. We even have some Python
13:16
scripts that we can use. And so all of
13:18
these reference documents are called out
13:20
in the skill.md so the agent knows it
13:22
can go deeper to get those. And then for
13:24
some like the world clock, we literally
13:26
just have a skill.md because this is
13:28
just really like for converting time
13:30
zones. Obviously, we don't need that
13:32
much context for the agent to know how
13:34
to do that. And so it's just a pretty
13:36
simple skill.md only a couple of hundred
13:38
lines long. And so the way that this
13:40
works, I have my pideantic AI agent. I
13:43
have a lot of other content on my
13:44
channel covering Pyant AI. So I won't go
13:47
too much into the weeds here, but we
13:49
have our agent definition, which by the
13:51
way, this agent you can use Open Router,
13:53
O Lama, or OpenAI, easy to extend it for
13:55
others as well. So again, not stuck to
13:58
the clawed ecosystem. And what we're
14:00
doing here is we are creating a dynamic
14:02
system prompt. And so when we first
14:04
define the agent, we're not setting the
14:07
system prompt at all because we're going
14:08
to do it right here. And so in pineanti
14:11
the way the way that you do this is you
14:13
reference your agent dotsystem prompt.
14:16
This is our Python decorator. Now the
14:18
function below this is where we get to
14:19
define the system prompt for our agent.
14:22
So we can inject things at runtime
14:24
because what we're doing with this line
14:26
of code right here is we're calling a
14:29
function that I'm not going to get into
14:30
the weeds of that is going to search
14:33
this skills directory. It's going to
14:34
find every single skill.md take the YAML
14:37
front matter. It's going to extract that
14:39
from the skill.m MD and then put it into
14:42
the system prompt. And so we have all of
14:44
the descriptions of the skills and their
14:46
paths as well as our primary system
14:49
prompt. So we still have our base
14:51
instructions that don't change. In fact,
14:53
a lot of my instructions here is just
14:54
telling the agent how to use skills. So
14:56
it's very important. Large language
14:58
models by themselves do not understand
15:00
how to leverage these capabilities. What
15:02
Claude did and what we have to do oursel
15:04
is be very descriptive here. Like here's
15:06
what skills are. Here's the metadata so
15:08
you know the ones that are available to
15:10
you. And then here is step by step how
15:12
you leverage a skill when the
15:14
description is screaming out to you that
15:16
you want to use that capability. So all
15:18
the prompting that I went over here is
15:20
the first layer of progressive
15:21
disclosure. The dynamic system prompt is
15:24
how we are letting the agent know about
15:26
everything upfront. And so then we get
15:28
into our tool set. And so I'm giving a
15:31
single tool set to my Pantic AI agent
15:34
that has everything it needs to work
15:36
with the skills to basically read
15:38
everything we have in the skills
15:39
directory. And so going to that
15:41
definition here, there are three tools
15:44
that we are giving. So we have the load
15:46
skill and read reference. And then one
15:49
other tool that I have here just to make
15:51
it easier for the agent is to list the
15:53
reference documents just in case the
15:54
skill.md doesn't reference it directly
15:58
at that at least then our agent is still
16:00
able to find it. So we're just trying to
16:02
make it as easy as possible to discover
16:05
everything. That's the whole point of
16:06
skills is discovering the capabilities
16:08
that it has access to. And so for
16:11
example, to load a skill, we just have
16:13
to give the name of the skill. That's
16:15
one of the things that's included in the
16:17
system prompt. And so what we do here is
16:19
we have our skill path that's set in our
16:22
environment variable and then we have
16:23
the name and then we're looking for the
16:25
skill.md there. And so we're loading all
16:27
of that and then we're returning the
16:29
content of the skill.md. That's how
16:31
we're including it now in the context
16:33
window for the agent going forward. And
16:34
it's very similar for when we're reading
16:36
one of our reference documents as well.
16:38
The code is actually almost identical,
16:41
but there are some differences there to
16:42
make sure that we're reading a reference
16:44
document specific to the skill. some
16:46
protections that I have in place for the
16:48
agent. And so, yeah, that's pretty much
16:51
the agent as a whole. Like, that's
16:52
that's how it works. It's super simple
16:54
in the end. And also, because I have
16:56
this as a Pantic AI tool set, you can
17:00
take this tool set, like you could copy
17:01
this file and then just a couple of
17:03
these other ones here, and you could
17:05
bring this into your own Pantic AI agent
17:07
in just a couple of minutes. And your AI
17:08
coding assistant could help you do this
17:10
so incredibly fast. So, please use this
17:13
as a resource for yourself. just give it
17:15
this repository and say like, "Hey, I
17:17
have all these skills." You can put like
17:18
literally any skill that you want in
17:21
this folder right here and then the next
17:22
time you interact with the agent, it'll
17:23
have those capabilities automatically.
17:25
So, very dynamic system that I built for
17:27
you. Really good starting point for any
17:29
kind of system you want to create. Now,
17:31
one other really important thing to
Build Your Own Custom Skills
17:33
cover here is how you can build your own
17:35
skills. And so, this guide that I have
17:37
linked in the description is a really
17:39
good starting point. Another quick tip
17:41
that I have for you, super useful. If
17:44
you go in Claw Desktop, you can use it
17:46
to help you build your skills that you
17:48
can then bring into the skill directory
17:50
for your custom agent. So, you just go
17:52
to file settings and then capabilities.
17:56
You scroll all the way down to skills,
17:57
go to example skills, and you can toggle
17:59
on the skill creator. So, this is really
18:02
meta, but this is a skill to help you
18:04
build more skills. So when Claude uses
18:07
this, it's going to pull in all the
18:08
instructions and best practices for
18:10
creating skills and guide you through
18:12
that process. You can go here and say
18:14
like, "Hey, help me build a skill for
18:16
LinkedIn posting or help me build a
18:17
skill to generate powerpoints or to
18:19
create standard operating procedures,
18:21
like whatever you need." And it'll walk
18:22
you through creating that. And then
18:24
it'll create a skill.md and then
18:26
potentially some of those reference
18:28
documents and you can take that and just
18:29
put it in a new folder here in the
18:31
skills directory. It is that easy to
18:33
build your own skills and the sky's is
18:35
the limit for the capabilities that you
18:37
can create. All right, so at this point
18:39
we now know the importance of skills and
Testing Agent Reliability with Evals
18:41
how to build them into any agent that we
18:44
want. But the big question we have here
18:46
is reliability. When we take these
18:49
capabilities and you could have dozens
18:50
of skills, you give them to your agent.
18:52
How do you know that the agent is always
18:54
going to leverage them when you want it
18:56
to? Like you might have a skill for
18:58
creating X posts, but you ask it to help
19:01
you with content creation and it doesn't
19:02
pull that skill because it doesn't know
19:04
that content creation should mean that
19:06
it should pull the X skill, right? Like
19:08
you want to test for those things, but
19:10
when you have dozens of different
19:11
skills, it's really annoying to interact
19:13
with the agent and send in a question
19:15
and make sure it's using each one of
19:16
them properly every single time you make
19:18
changes to your agent. So that is where
19:21
eval comes in. we can create an
19:23
automated way to define questions and
19:25
the expected tool calls or in this case
19:27
the expected skills that it leverages.
19:31
And so I'll cover what that looks like
19:32
with you and then also get into
19:34
observability. So when our agent is
19:35
running in production using these
19:37
different skills, we can look at how
19:39
real users are interacting with our
19:40
agent and making sure the agent is
19:42
responding appropriately. And I'm pretty
19:44
excited to get into this for the last
19:46
part of the video here. I'm going to be
19:47
pretty brief, but this is something I
19:49
don't get to cover enough on my channel.
19:51
Evals and observability are things that
19:53
are super important, but I don't get to
19:56
make content on it on my channel very
19:58
much. So, luckily for us, Pideantic AI
20:01
has a very robust evaluation framework
20:04
built right in. And so, essentially what
20:07
we can do is create these YAML files
20:10
where we define all of our test cases.
20:13
And so, for example, I'm going to send
20:15
in the question, what's [snorts] the
20:16
weather in New York right now? And then
20:18
I have an evaluator to make sure that
20:20
the weather skill was loaded. So we can
20:22
also create our custom evaluators. I
20:25
don't want to get into the code too much
20:27
right now. You can read up on this in
20:29
the documentation. Use this as an
20:31
example for your AI coding assistant.
20:32
But I have this custom evaluator to make
20:34
sure that the right skills are loaded
20:36
based on the questions that I send in.
20:38
So now instead of me having to go into
20:39
the agent and ask it each of these
20:41
things to make sure it's using the
20:43
different skills like the code review
20:45
skill and the research assistant skill,
20:47
now I can just run this single script.
20:49
So I can call this Python script right
20:52
here to run my evaluators. It loads in
20:54
my golden data set as I call it. Goes
20:57
through the questions one at a time. So,
20:58
I am paying for the LLM credits, but
21:00
these are really cheap, really fast,
21:03
just a smoke test to make sure that all
21:06
the different skills that I've added to
21:08
my folder are actually being used
21:10
properly by my agent. If it's not, then
21:12
it means that maybe there's an issue in
21:13
my loading capability or just my system
21:15
prompt needs to be better or the skill
21:17
descriptions need to be better. Like,
21:19
there's definitely different things that
21:20
need to be adjusted if the agent isn't
21:22
working as you expect it to. And so eval
21:25
are very important to run every single
21:27
time you change the system prompt for
21:29
your agent or even just the skills that
21:31
you're giving it access to. So I also
21:33
have instructions in the readme for how
21:35
to run the evals. And you can feel free
21:37
to poke around in the code for this as
21:39
well if you want to see how to set this
21:40
up for your own Pantic AI agents. But
21:42
you want to do this for pretty much any
21:44
agent you're deploying to production.
21:46
Evals are so important and skills is
21:48
just a good example because there's just
21:49
so many different capabilities that we
21:51
want to test for here. So logs are
21:53
pretty verbose. Uh but I'm just using
21:55
Haiku for all the tests here. So it's
21:57
really nice and fast. But at the bottom
21:59
here, 25 out of 25 cases have passed.
22:02
And so I've sent in a lot of different
22:03
requests to make sure the agent properly
22:06
understands all of the skills that I've
22:08
given it. So it's good to do this
22:10
instead of having to do a bunch of
22:11
manual testing myself after every single
22:14
time I adjust my agent. So, I'll also
22:16
link to this page for padantic evals in
22:19
the description if you want to dive into
22:21
this and really take your agent
22:22
seriously before deploying them to
22:24
production. And the other thing I want
Production Observability with Logfire
22:26
to talk about is observability with
22:27
logfire because eval are great when you
22:30
want to test your agent locally, but how
22:31
about when users are actually using your
22:33
agent in production, but you want to be
22:35
able to peer into the traces as they're
22:37
called to see the decisions your agent
22:39
is making when people are using it out
22:41
in the wild. And so, that's why we need
22:43
a tool like Logfire. So it's created by
22:45
the Pantic team. They also made Pyantic
22:47
AI. So it's just a fantastic integration
22:49
to have here. And it's really easy to
22:51
set it up. And so there's just a minimal
22:53
amount of code that I have to have in my
22:56
agent definition file. So the logfire
22:59
token is one of the environment
23:00
variables. I explained that in the
23:01
readme. And then we can configure
23:03
logfire. So it's going to instrument all
23:05
the podantic agents as in every time we
23:07
invoke a tool interact with the LLM.
23:09
It's going to send all of that as
23:12
telemetry data. So we can track this
23:14
running it locally like you're seeing
23:16
right here, but then also in production.
23:18
And so yeah, I'm also going to have a
23:20
link to Logfire. I just wanted to
23:22
mention this quick like this is so
23:23
important being able to see our usage
23:25
like token usage and cost in production.
23:28
Looking into the different traces, like
23:29
if a user reports a problem, we can go
23:31
in here and see like, okay, where did
23:32
the agent mess up? Like is it something
23:34
wrong with their system? Did it just use
23:36
a tool incorrectly like a bad parameter?
23:38
We can look at all the parameters, all
23:39
the tool calls that it made. So we can
23:41
see the decisions even when we're not
23:44
running the agent locally. It's very
23:46
very important to have evals and
23:47
observability when you want to take your
23:50
agent seriously and paid with logfire
23:52
and pantic AI just makes it so easy. So
Wrap-up
23:55
there you go. That is your guide for
23:57
building skills into any AI agent that
24:00
you want. And you even got a bit of a
24:02
bonus with evals and observability
24:04
because it is important to make sure
24:05
we're constantly checking our agent
24:07
making sure that it's leveraging our
24:09
tools properly. Because with skills, we
24:12
can give our agents dozens and dozens of
24:14
capabilities like I've shown you here.
24:17
So, if you appreciate this video and
24:18
you're looking forward to more things on
24:20
building AI agents, I would really
24:22
appreciate a like and a subscribe. And
24:24
with that, I will see you in the next